import * as k8s from "@kubernetes/client-node";
import { PodsController } from "./pods.controller.js";
import { PythonInterpreterController } from "./python-interpreter.controller.js";

export class InterpreterClient {
  private readonly kubeConfig: k8s.KubeConfig;
  private readonly coreApi: k8s.CoreV1Api;
  private readonly podsController: PodsController;
  public readonly py: PythonInterpreterController;

  private constructor() {
    this.kubeConfig = new k8s.KubeConfig();
    this.kubeConfig.loadFromDefault();
    this.coreApi = this.kubeConfig.makeApiClient(k8s.CoreV1Api);
    this.podsController = new PodsController(this.coreApi);
    this.py = new PythonInterpreterController(
      this.podsController,
      this.kubeConfig,
    );
  }

  static async create(): Promise<InterpreterClient> {
    const client = new InterpreterClient();
    await client.initialize();
    return client;
  }

  /**
   * Initializes all controllers. Must be called before using the client.
   */
  async initialize(): Promise<void> {
    await this.py.initialize();
  }

  /**
   * Cleans up all resources.
   */
  async cleanup(): Promise<void> {
    await this.py.cleanup();
  }
}
