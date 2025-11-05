#!/bin/bash
set -e

if ! command -v go &> /dev/null; then
    echo "Go could not be found. Please install Go from https://go.dev/doc/install."
    exit 1
fi

if ! command -v kubectl &> /dev/null; then
    echo "kubectl could not be found. Please install kubectl from https://kubernetes.io/docs/tasks/tools/."
    exit 1
fi

go install sigs.k8s.io/kind@v0.30.0

kind delete cluster --name interpreter || true

kind create cluster --name interpreter

echo "Cluster created"