import { NextResponse } from 'next/server';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const execFileAsync = promisify(execFile);

interface TestCaseInput {
  id: number;
  input: any[];
  expectedOutput: any;
  isHidden: boolean;
  displayInput: string;
  displayExpected: string;
}

interface SandboxOutcome {
  engine: string;
  runtimeLabel: string;
  compileError?: string;
  stdout: string;
  stderr: string;
}

function toSnakeCase(camel: string): string {
  return camel.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

function areOutputsEqual(actual: any, expected: any): boolean {
  if (actual === expected) return true;
  if (Array.isArray(actual) && Array.isArray(expected)) {
    if (actual.length !== expected.length) return false;
    return actual.every((v, i) => areOutputsEqual(v, expected[i]));
  }
  return JSON.stringify(actual) === JSON.stringify(expected);
}

function buildPythonDriver(code: string, functionName: string, testCases: TestCaseInput[]): string {
  const snakeName = toSnakeCase(functionName);
  const serializedCases = JSON.stringify(
    testCases.map((tc) => ({ id: tc.id, input: tc.input }))
  );

  return `${code}

import json as _pjson
import time as _ptime

_fn = globals().get("${snakeName}") or globals().get("${functionName}")
if _fn is None and "Solution" in globals():
    _sol = Solution()
    _fn = getattr(_sol, "${snakeName}", None) or getattr(_sol, "${functionName}", None)

_cases = _pjson.loads(${JSON.stringify(serializedCases)})

if _fn is None:
    print("__PLACIFY_FATAL__:Function '${snakeName}' or '${functionName}' is not defined.")
else:
    for _c in _cases:
        _t0 = _ptime.perf_counter()
        try:
            _args = _c["input"]
            _out = _fn(*_args)
            _ms = round((_ptime.perf_counter() - _t0) * 1000, 2)
            print("__PLACIFY_CASE__:" + _pjson.dumps({"id": _c["id"], "ok": True, "output": _out, "ms": _ms}))
        except Exception as _ex:
            print("__PLACIFY_CASE__:" + _pjson.dumps({"id": _c["id"], "ok": False, "error": str(_ex), "ms": 0}))
`;
}

function buildCppDriver(code: string, functionName: string, testCases: TestCaseInput[]): string {
  const sampleArgs = testCases[0]?.input || [];
  const sampleOut = testCases[0]?.expectedOutput;
  const arg0IsArray = Array.isArray(sampleArgs[0]);
  const arg0IsString = typeof sampleArgs[0] === 'string';
  const arg1IsNumber = typeof sampleArgs[1] === 'number';
  const arg1IsString = typeof sampleArgs[1] === 'string';
  const outIsArray = Array.isArray(sampleOut);
  const outIsBool = typeof sampleOut === 'boolean';
  const usesSolutionClass = /\bclass\s+Solution\b/.test(code);
  const callPrefix = usesSolutionClass ? 'sol.' : '';

  const printHelper = outIsArray
    ? `
void _printOut(const std::vector<int>& v) {
    std::cout << "[";
    for (size_t i = 0; i < v.size(); ++i) {
        if (i) std::cout << ",";
        std::cout << v[i];
    }
    std::cout << "]";
}`
    : outIsBool
    ? `void _printOut(bool b) { std::cout << (b ? "true" : "false"); }`
    : `void _printOut(int v) { std::cout << v; }`;

  const caseBlocks = testCases
    .map((tc) => {
      let argDecls = '';
      let callExpr = '';

      if (arg0IsArray && arg1IsNumber) {
        const arrLiteral = `{${(tc.input[0] as number[]).join(', ')}}`;
        argDecls = `std::vector<int> a0 = ${arrLiteral}; int a1 = ${Number(tc.input[1])};`;
        callExpr = `${callPrefix}${functionName}(a0, a1)`;
      } else if (arg0IsArray && tc.input.length === 1) {
        const arrLiteral = `{${(tc.input[0] as number[]).join(', ')}}`;
        argDecls = `std::vector<int> a0 = ${arrLiteral};`;
        callExpr = `${callPrefix}${functionName}(a0)`;
      } else if (arg0IsString && arg1IsString) {
        argDecls = `std::string a0 = ${JSON.stringify(tc.input[0])}; std::string a1 = ${JSON.stringify(tc.input[1])};`;
        callExpr = `${callPrefix}${functionName}(a0, a1)`;
      }

      return `{
        ${argDecls}
        auto _t0 = std::chrono::high_resolution_clock::now();
        auto _res = ${callExpr};
        auto _t1 = std::chrono::high_resolution_clock::now();
        double _ms = std::chrono::duration<double, std::milli>(_t1 - _t0).count();
        std::cout << "__PLACIFY_CASE__:{\\"id\\":${tc.id},\\"ok\\":true,\\"output\\":";
        _printOut(_res);
        std::cout << ",\\"ms\\":" << _ms << "}\\n";
    }`;
    })
    .join('\n');

  return `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
#include <unordered_map>
#include <unordered_set>
#include <map>
#include <set>
#include <queue>
#include <chrono>
using namespace std;
${code}
${printHelper}
int main() {
${usesSolutionClass ? '    Solution sol;' : ''}
${caseBlocks}
    return 0;
}
`;
}

function buildJavaDriver(code: string, functionName: string, testCases: TestCaseInput[]): string {
  const sampleArgs = testCases[0]?.input || [];
  const sampleOut = testCases[0]?.expectedOutput;
  const arg0IsArray = Array.isArray(sampleArgs[0]);
  const arg0IsString = typeof sampleArgs[0] === 'string';
  const arg1IsNumber = typeof sampleArgs[1] === 'number';
  const arg1IsString = typeof sampleArgs[1] === 'string';
  const outIsArray = Array.isArray(sampleOut);

  const printStmt = outIsArray
    ? `System.out.print(Arrays.toString(_res).replace(" ", ""));`
    : `System.out.print(_res);`;

  const caseBlocks = testCases
    .map((tc) => {
      let argDecls = '';
      let callExpr = '';

      if (arg0IsArray && arg1IsNumber) {
        const arrLiteral = `{${(tc.input[0] as number[]).join(', ')}}`;
        argDecls = `int[] a0 = new int[]${arrLiteral}; int a1 = ${Number(tc.input[1])};`;
        callExpr = `sol.${functionName}(a0, a1)`;
      } else if (arg0IsArray && tc.input.length === 1) {
        const arrLiteral = `{${(tc.input[0] as number[]).join(', ')}}`;
        argDecls = `int[] a0 = new int[]${arrLiteral};`;
        callExpr = `sol.${functionName}(a0)`;
      } else if (arg0IsString && arg1IsString) {
        argDecls = `String a0 = ${JSON.stringify(tc.input[0])}; String a1 = ${JSON.stringify(tc.input[1])};`;
        callExpr = `sol.${functionName}(a0, a1)`;
      }

      const retType = outIsArray ? 'int[]' : typeof sampleOut === 'boolean' ? 'boolean' : 'int';

      return `        try {
            ${argDecls}
            long _t0 = System.nanoTime();
            ${retType} _res = ${callExpr};
            double _ms = (System.nanoTime() - _t0) / 1_000_000.0;
            System.out.print("__PLACIFY_CASE__:{\\"id\\":${tc.id},\\"ok\\":true,\\"output\\":");
            ${printStmt}
            System.out.println(",\\"ms\\":" + _ms + "}");
        } catch (Exception _e) {
            System.out.println("__PLACIFY_CASE__:{\\"id\\":${tc.id},\\"ok\\":false,\\"error\\":\\"" + _e.toString().replace("\\"", "'") + "\\",\\"ms\\":0}");
        }`;
    })
    .join('\n');

  const importsSet = new Set<string>(['import java.util.*;']);
  const strippedCode = code
    .replace(/^\s*import\s+[^;]+;\s*$/gm, (match) => {
      importsSet.add(match.trim());
      return '';
    })
    .replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');

  return `${Array.from(importsSet).join('\n')}

public class Main {
    public static void main(String[] args) {
        Solution sol = new Solution();
${caseBlocks}
    }
}

${strippedCode}
`;
}

async function runLocally(language: 'python' | 'java', sourceCode: string): Promise<SandboxOutcome | null> {
  let workDir = '';
  try {
    workDir = await mkdtemp(join(tmpdir(), 'placify-exec-'));

    if (language === 'python') {
      const scriptPath = join(workDir, 'main.py');
      await writeFile(scriptPath, sourceCode, 'utf8');

      for (const pyBin of ['python', 'python3', 'py']) {
        try {
          const { stdout, stderr } = await execFileAsync(pyBin, ['-I', scriptPath], {
            cwd: workDir,
            timeout: 5000,
            maxBuffer: 1024 * 1024,
          });
          return {
            engine: 'local-runtime',
            runtimeLabel: 'Python 3 (Local Runtime)',
            stdout: stdout || '',
            stderr: stderr || '',
          };
        } catch (err: any) {
          if (err?.code === 'ENOENT' || err?.code === 'EACCES') continue;
          return {
            engine: 'local-runtime',
            runtimeLabel: 'Python 3 (Local Runtime)',
            stdout: err?.stdout || '',
            stderr: err?.stderr || err?.message || 'Python execution error',
          };
        }
      }
      return null;
    }

    if (language === 'java') {
      const javaPath = join(workDir, 'Main.java');
      await writeFile(javaPath, sourceCode, 'utf8');

      try {
        await execFileAsync('javac', ['Main.java'], {
          cwd: workDir,
          timeout: 10000,
          maxBuffer: 1024 * 1024,
        });
      } catch (compileErr: any) {
        if (compileErr?.code === 'ENOENT') return null;
        return {
          engine: 'local-runtime',
          runtimeLabel: 'Java JDK 21 (Local Compiler)',
          compileError: (compileErr?.stderr || compileErr?.stdout || compileErr?.message || 'Compilation failed').trim(),
          stdout: '',
          stderr: '',
        };
      }

      try {
        const { stdout, stderr } = await execFileAsync('java', ['-Xmx128m', '-cp', workDir, 'Main'], {
          cwd: workDir,
          timeout: 5000,
          maxBuffer: 1024 * 1024,
        });
        return {
          engine: 'local-runtime',
          runtimeLabel: 'Java JDK 21 (Local Runtime)',
          stdout: stdout || '',
          stderr: stderr || '',
        };
      } catch (runErr: any) {
        return {
          engine: 'local-runtime',
          runtimeLabel: 'Java JDK 21 (Local Runtime)',
          stdout: runErr?.stdout || '',
          stderr: runErr?.stderr || runErr?.message || 'Java runtime error',
        };
      }
    }

    return null;
  } finally {
    if (workDir) {
      await rm(workDir, { recursive: true, force: true }).catch(() => {});
    }
  }
}

async function runOnGodboltCpp(sourceCode: string): Promise<SandboxOutcome | null> {
  try {
    const res = await fetch('https://godbolt.org/api/compiler/g142/compile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        source: sourceCode,
        lang: 'c++',
        options: {
          userArguments: '-std=c++20 -O2',
          compilerOptions: { executorRequest: true },
          executeParameters: { args: [], stdin: '' },
        },
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) return null;
    const data = await res.json();
    const buildStderr = (data.buildResult?.stderr || []).map((x: any) => x.text).join('\n').trim();
    if (data.buildResult && data.buildResult.code !== 0) {
      return {
        engine: 'godbolt-sandbox',
        runtimeLabel: 'GCC 14.2 C++20 (Godbolt Sandbox)',
        compileError: buildStderr || 'C++ compilation failed',
        stdout: '',
        stderr: '',
      };
    }

    const stdout = (data.stdout || []).map((x: any) => x.text).join('\n');
    const stderr = (data.stderr || []).map((x: any) => x.text).join('\n');
    return {
      engine: 'godbolt-sandbox',
      runtimeLabel: 'GCC 14.2 C++20 (Godbolt Sandbox)',
      stdout,
      stderr,
    };
  } catch {
    return null;
  }
}

async function runOnPaiza(language: 'python' | 'java' | 'cpp', sourceCode: string): Promise<SandboxOutcome | null> {
  const paizaLang = language === 'python' ? 'python3' : language;
  try {
    const createRes = await fetch('https://api.paiza.io/runners/create.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source_code: sourceCode,
        language: paizaLang,
        api_key: 'guest',
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!createRes.ok) return null;
    const created = await createRes.json();
    if (!created.id) return null;

    for (let i = 0; i < 10; i++) {
      await new Promise((r) => setTimeout(r, 800));
      const detailRes = await fetch(
        `https://api.paiza.io/runners/get_details.json?id=${encodeURIComponent(created.id)}&api_key=guest`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (!detailRes.ok) continue;
      const details = await detailRes.json();
      if (details.status === 'completed') {
        if (
          details.build_exit_code !== undefined &&
          details.build_exit_code !== null &&
          Number(details.build_exit_code) !== 0
        ) {
          return {
            engine: 'paiza-sandbox',
            runtimeLabel: `${language.toUpperCase()} (Cloud Sandbox)`,
            compileError: (details.build_stderr || details.build_stdout || 'Compilation failed').trim(),
            stdout: '',
            stderr: '',
          };
        }
        return {
          engine: 'paiza-sandbox',
          runtimeLabel: `${language.toUpperCase()} (Cloud Sandbox)`,
          stdout: details.stdout || '',
          stderr: details.stderr || '',
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      functionName,
      language,
      code,
      testCases,
    }: {
      functionName: string;
      language: 'python' | 'java' | 'cpp';
      code: string;
      testCases: TestCaseInput[];
    } = body;

    if (!functionName || !language || !code || !Array.isArray(testCases)) {
      return NextResponse.json({ error: 'Missing required execution fields.' }, { status: 400 });
    }

    let sourceCode = '';
    let outcome: SandboxOutcome | null = null;

    if (language === 'python') {
      sourceCode = buildPythonDriver(code, functionName, testCases);
      outcome = (await runLocally('python', sourceCode)) || (await runOnPaiza('python', sourceCode));
    } else if (language === 'java') {
      sourceCode = buildJavaDriver(code, functionName, testCases);
      outcome = (await runLocally('java', sourceCode)) || (await runOnPaiza('java', sourceCode));
    } else if (language === 'cpp') {
      sourceCode = buildCppDriver(code, functionName, testCases);
      outcome = (await runOnGodboltCpp(sourceCode)) || (await runOnPaiza('cpp', sourceCode));
    } else {
      return NextResponse.json({ error: 'Unsupported execution language.' }, { status: 400 });
    }

    if (!outcome) {
      return NextResponse.json(
        { error: 'No compiler sandbox was reachable to execute this code.' },
        { status: 502 }
      );
    }

    if (outcome.compileError) {
      return NextResponse.json({
        success: true,
        engine: outcome.engine,
        runtimeLabel: outcome.runtimeLabel,
        passedCases: 0,
        totalCases: testCases.length,
        totalRuntimeMs: 0,
        overallPassed: false,
        compileError: outcome.compileError,
        results: testCases.map((tc) => ({
          testCaseId: tc.id,
          passed: false,
          actualOutput: null,
          expectedOutput: tc.expectedOutput,
          displayInput: tc.displayInput,
          displayExpected: tc.displayExpected,
          runtimeMs: 0,
          error: `Compile Error: ${outcome!.compileError!.slice(0, 220)}`,
        })),
      });
    }

    const lines = outcome.stdout.split(/\r?\n/).filter(Boolean);
    const fatalLine = lines.find((l) => l.startsWith('__PLACIFY_FATAL__:'));
    if (fatalLine) {
      const msg = fatalLine.replace('__PLACIFY_FATAL__:', '').trim();
      return NextResponse.json({
        success: true,
        engine: outcome.engine,
        runtimeLabel: outcome.runtimeLabel,
        passedCases: 0,
        totalCases: testCases.length,
        totalRuntimeMs: 0,
        overallPassed: false,
        results: testCases.map((tc) => ({
          testCaseId: tc.id,
          passed: false,
          actualOutput: null,
          expectedOutput: tc.expectedOutput,
          displayInput: tc.displayInput,
          displayExpected: tc.displayExpected,
          runtimeMs: 0,
          error: msg,
        })),
      });
    }

    const parsedById = new Map<number, any>();
    for (const line of lines) {
      if (line.startsWith('__PLACIFY_CASE__:')) {
        try {
          const obj = JSON.parse(line.replace('__PLACIFY_CASE__:', ''));
          parsedById.set(Number(obj.id), obj);
        } catch {}
      }
    }

    let passedCases = 0;
    let totalMs = 0;

    const results = testCases.map((tc) => {
      const caseRes = parsedById.get(tc.id);
      if (!caseRes) {
        return {
          testCaseId: tc.id,
          passed: false,
          actualOutput: null,
          expectedOutput: tc.expectedOutput,
          displayInput: tc.displayInput,
          displayExpected: tc.displayExpected,
          runtimeMs: 0,
          error: outcome!.stderr ? outcome!.stderr.trim().slice(0, 200) : 'Execution did not produce output',
        };
      }

      if (!caseRes.ok) {
        return {
          testCaseId: tc.id,
          passed: false,
          actualOutput: null,
          expectedOutput: tc.expectedOutput,
          displayInput: tc.displayInput,
          displayExpected: tc.displayExpected,
          runtimeMs: 0,
          error: caseRes.error || 'Runtime error',
        };
      }

      const passed = areOutputsEqual(caseRes.output, tc.expectedOutput);
      if (passed) passedCases++;
      const ms = Math.round((Number(caseRes.ms) || 1) * 10) / 10;
      totalMs += ms;

      return {
        testCaseId: tc.id,
        passed,
        actualOutput: caseRes.output,
        expectedOutput: tc.expectedOutput,
        displayInput: tc.displayInput,
        displayExpected: tc.displayExpected,
        runtimeMs: ms,
      };
    });

    return NextResponse.json({
      success: true,
      engine: outcome.engine,
      runtimeLabel: outcome.runtimeLabel,
      passedCases,
      totalCases: testCases.length,
      totalRuntimeMs: Math.round(totalMs * 10) / 10,
      overallPassed: passedCases >= 4,
      results,
    });
  } catch (error: any) {
    console.error('[War Room Execute API Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Sandbox execution failed.' },
      { status: 500 }
    );
  }
}
