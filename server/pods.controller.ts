import * as k8s from "@kubernetes/client-node";

export class PodsController {
  constructor(private readonly api: k8s.CoreV1Api) {}

  /**
   * Creates a pod in the specified namespace.
   * @param namespace - Kubernetes namespace
   * @param spec - Pod specification
   * @returns Created pod object
   */
  async create(namespace: string, spec: k8s.V1Pod): Promise<k8s.V1Pod> {
    const name = spec.metadata?.name;
    if (!name) throw new Error("Pod spec must have metadata.name");
    return this.api.createNamespacedPod({ namespace, body: spec });
  }

  /**
   * Reads a pod from the specified namespace.
   * @param namespace - Kubernetes namespace
   * @param name - Pod name
   * @returns Pod object
   */
  async read(namespace: string, name: string): Promise<k8s.V1Pod> {
    return this.api.readNamespacedPod({ name, namespace });
  }

  /**
   * Deletes a pod from the specified namespace.
   * @param namespace - Kubernetes namespace
   * @param name - Pod name
   */
  async delete(namespace: string, name: string): Promise<void> {
    await this.api.deleteNamespacedPod({ name, namespace });
  }

  /**
   * Polls until pod's first container is ready.
   * @param namespace - Kubernetes namespace
   * @param name - Pod name
   * @returns Ready pod object
   */
  async waitUntilReady(namespace: string, name: string): Promise<k8s.V1Pod> {
    let pod = await this.read(namespace, name);
    while (!pod.status?.containerStatuses?.[0]?.ready) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      pod = await this.read(namespace, name);
    }
    return pod;
  }
}
