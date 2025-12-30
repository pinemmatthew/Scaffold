#!/bin/bash

echo "=== Proof Editor Prerequisites Check ==="
echo ""

# Check Node.js
echo "Checking Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "✓ Node.js installed: $NODE_VERSION"
else
    echo "✗ Node.js not found"
    echo "  Install from: https://nodejs.org/"
fi

echo ""

# Check Rust
echo "Checking Rust..."
if command -v rustc &> /dev/null; then
    RUST_VERSION=$(rustc --version)
    echo "✓ Rust installed: $RUST_VERSION"
else
    echo "✗ Rust not found"
    echo "  Install from: https://rustup.rs/"
fi

echo ""

# Check Lean 4
echo "Checking Lean 4..."
if command -v lean &> /dev/null; then
    LEAN_VERSION=$(lean --version)
    echo "✓ Lean 4 installed: $LEAN_VERSION"
else
    echo "✗ Lean 4 not found (optional for development)"
    echo "  Install from: https://leanprover.github.io/lean4/doc/setup.html"
fi

echo ""
echo "=== Check Complete ==="