import * as k8s from "@kubernetes/client-node";
import { PodsController } from "../pods.controller.js";
import { JavaScriptInterpreterController } from "./javascript-interpreter.controller.js";
import { PythonInterpreterController } from "./python-interpreter.controller.js";
import { ShellController } from "./shell.controller.js";

export class InterpreterClient {
  private readonly kubeConfig: k8s.KubeConfig;
  private readonly coreApi: k8s.CoreV1Api;
  private readonly podsController: PodsController;
  private readonly namespace: string;
  private readonly podName: string;
  public readonly py: PythonInterpreterController;
  public readonly js: JavaScriptInterpreterController;
  public readonly sh: ShellController;

  private constructor() {
    this.kubeConfig = new k8s.KubeConfig();
    this.kubeConfig.loadFromDefault();
    this.coreApi = this.kubeConfig.makeApiClient(k8s.CoreV1Api);
    this.podsController = new PodsController(this.coreApi);
    this.namespace = "default";
    this.podName = InterpreterClient.createPodName();
    this.py = new PythonInterpreterController(
      this.kubeConfig,
      this.namespace,
      this.podName,
    );
    this.js = new JavaScriptInterpreterController(
      this.kubeConfig,
      this.namespace,
      this.podName,
    );
    this.sh = new ShellController(
      this.kubeConfig,
      this.namespace,
      this.podName,
    );
  }

  private static createPodName(): string {
    return `executor-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  static async create(): Promise<InterpreterClient> {
    const client = new InterpreterClient();
    await client.initialize();
    return client;
  }

  private async initialize(): Promise<void> {
    const podSpec: k8s.V1Pod = {
      metadata: {
        name: this.podName,
        namespace: this.namespace,
      },
      spec: {
        activeDeadlineSeconds: 300,
        terminationGracePeriodSeconds: 0,
        securityContext: {
          runAsNonRoot: true,
          runAsUser: 1000,
          runAsGroup: 1000,
          fsGroup: 1000,
          seccompProfile: {
            type: "RuntimeDefault",
          },
        },
        containers: [
          {
            name: "executor",
            image: "executor:latest",
            imagePullPolicy: "Never",
            securityContext: {
              allowPrivilegeEscalation: false,
              runAsNonRoot: true,
              runAsUser: 1000,
              capabilities: {
                drop: ["ALL"],
              },
            },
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
  }

  async cleanup(): Promise<void> {
    await this.podsController.delete(this.namespace, this.podName);
  }
}
