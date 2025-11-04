import * as k8s from "@kubernetes/client-node";
import { Writable } from "stream";
import { PodsController } from "./pods.controller.js";

interface ExecutionResult {
  stdout: string;
  stderr: string;
  status: k8s.V1Status | null;
}

export class PythonInterpreterController {
  private readonly namespace: string;
  private readonly podName: string;
  private isReady = false;

  constructor(
    private readonly podsController: PodsController,
    private readonly kubeConfig: k8s.KubeConfig,
    namespace = "default",
  ) {
    this.namespace = namespace;
    this.podName = `python-executor-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 9)}`;
  }

  /**
   * Initializes the Python interpreter pod.
   * Must be called before exec().
   */
  async initialize(): Promise<void> {
    if (this.isReady) return;

    const podSpec: k8s.V1Pod = {
      metadata: {
        name: this.podName,
        namespace: this.namespace,
      },
      spec: {
        activeDeadlineSeconds: 300,
        terminationGracePeriodSeconds: 0,
        containers: [
          {
            name: "executor",
            image: "python-executor:latest",
            imagePullPolicy: "Never",
            resources: {
              requests: { cpu: "250m", memory: "256Mi" },
              limits: { cpu: "250m", memory: "256Mi" },
            },
          },
        ],
        restartPolicy: "Never",
      },
    };

    await this.podsController.create(this.namespace, podSpec);
    await this.podsController.waitUntilReady(this.namespace, this.podName);
    this.isReady = true;
  }

  /**
   * Executes Python code in the interpreter pod.
   * @param code - Python code to execute
   * @returns Execution result containing stdout, stderr, and exit code
   */
  async exec(code: string): Promise<ExecutionResult> {
    if (!this.isReady) {
      throw new Error("Not initialized");
    }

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
      ["python3", "-c", code],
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

  /**
   * Cleans up the interpreter pod.
   */
  async cleanup(): Promise<void> {
    if (this.isReady) {
      await this.podsController.delete(this.namespace, this.podName);
      this.isReady = false;
    }
  }
}
