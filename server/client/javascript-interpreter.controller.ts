import * as k8s from "@kubernetes/client-node";
import { Writable } from "stream";

interface ExecutionResult {
  stdout: string;
  stderr: string;
  status: k8s.V1Status | null;
}

export class JavaScriptInterpreterController {
  constructor(
    private readonly kubeConfig: k8s.KubeConfig,
    private readonly namespace: string,
    private readonly podName: string,
  ) {}

  async exec(code: string): Promise<ExecutionResult> {
    const exec = new k8s.Exec(this.kubeConfig);
    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];

    const stdoutStream = new Writable({
      write(chunk, _, callback) {
        stdoutChunks.push(chunk);
        callback();
      },
    });

    const stderrStream = new Writable({
      write(chunk, _, callback) {
        stderrChunks.push(chunk);
        callback();
      },
    });

    let status: k8s.V1Status | null = null;

    const ws = await exec.exec(
      this.namespace,
      this.podName,
      "executor",
      ["node", "-e", code],
      stdoutStream,
      stderrStream,
      null,
      false,
      (s) => {
        status = s;
      },
    );

    await new Promise<void>((resolve) => {
      ws.on("close", () => resolve());
    });

    return {
      stdout: Buffer.concat(stdoutChunks).toString("utf8"),
      stderr: Buffer.concat(stderrChunks).toString("utf8"),
      status,
    };
  }
}
