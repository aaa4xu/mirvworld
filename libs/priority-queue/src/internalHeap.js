/**
 * Lightweight binary heap used internally by priority-queue.
 * Kept here to avoid depending on @datastructures-js/heap while preserving API expectations.
 */
class BinaryHeap {
  /**
   * @param {function} compare
   * @param {array} [values]
   * @param {any} [leaf]
   */
  constructor(compare, values, leaf) {
    if (typeof compare !== 'function') {
      throw new Error('BinaryHeap constructor expects a compare function');
    }
    this._compare = compare;
    this._nodes = Array.isArray(values) ? values : [];
    this._leaf = leaf || null;

    if (this._nodes.length > 0) {
      this.fix();
    }
  }

  toArray() {
    return this._nodes.slice();
  }

  _heapifyUp(startIndex) {
    const nodes = this._nodes;
    const compare = this._compare;
    let childIndex = startIndex;

    while (childIndex > 0) {
      const parentIndex = (childIndex - 1) >> 1;
      if (compare(nodes[parentIndex], nodes[childIndex]) <= 0) {
        break;
      }
      const temp = nodes[parentIndex];
      nodes[parentIndex] = nodes[childIndex];
      nodes[childIndex] = temp;
      childIndex = parentIndex;
    }
  }

  _heapifyDown(startIndex) {
    const nodes = this._nodes;
    const compare = this._compare;
    const size = nodes.length;
    let parentIndex = startIndex;

    while (true) {
      const leftChildIndex = (parentIndex * 2) + 1;
      if (leftChildIndex >= size) {
        break;
      }

      const rightChildIndex = leftChildIndex + 1;
      let childIndex = leftChildIndex;

      if (rightChildIndex < size
        && compare(nodes[leftChildIndex], nodes[rightChildIndex]) > 0) {
        childIndex = rightChildIndex;
      }

      if (compare(nodes[parentIndex], nodes[childIndex]) <= 0) {
        break;
      }

      const temp = nodes[parentIndex];
      nodes[parentIndex] = nodes[childIndex];
      nodes[childIndex] = temp;
      parentIndex = childIndex;
    }
  }

  _heapifyDownUntil(index) {
    const nodes = this._nodes;
    const compare = this._compare;
    let parentIndex = 0;
    let leftChildIndex = 1;

    while (leftChildIndex < index) {
      const rightChildIndex = leftChildIndex + 1;
      let childIndex = leftChildIndex;

      if (rightChildIndex < index
        && compare(nodes[leftChildIndex], nodes[rightChildIndex]) > 0) {
        childIndex = rightChildIndex;
      }

      if (compare(nodes[parentIndex], nodes[childIndex]) <= 0) {
        break;
      }

      const temp = nodes[parentIndex];
      nodes[parentIndex] = nodes[childIndex];
      nodes[childIndex] = temp;

      parentIndex = childIndex;
      leftChildIndex = (parentIndex * 2) + 1;
    }
  }

  insert(value) {
    this._nodes.push(value);
    this._heapifyUp(this._nodes.length - 1);
    if (this._leaf === null || this._compare(value, this._leaf) > 0) {
      this._leaf = value;
    }
    return this;
  }

  push(value) {
    return this.insert(value);
  }

  extractRoot() {
    const size = this._nodes.length;
    if (size === 0) {
      return null;
    }

    const root = this.root();
    const last = this._nodes.pop();
    if (this._nodes.length > 0 && last !== undefined) {
      this._nodes[0] = last;
      this._heapifyDown(0);
    }

    if (root === this._leaf || this._nodes.length === 0) {
      this._leaf = null;
    }

    return root;
  }

  pop() {
    return this.extractRoot();
  }

  sort() {
    const size = this._nodes.length;
    for (let i = size - 1; i > 0; i -= 1) {
      const temp = this._nodes[0];
      this._nodes[0] = this._nodes[i];
      this._nodes[i] = temp;
      this._heapifyDownUntil(i);
    }
    return this._nodes;
  }

  fix() {
    const size = this._nodes.length;

    for (let i = Math.floor(size / 2) - 1; i >= 0; i -= 1) {
      this._heapifyDown(i);
    }

    this._leaf = null;
    for (let i = Math.floor(size / 2); i < size; i += 1) {
      const value = this._nodes[i];
      if (this._leaf === null || this._compare(value, this._leaf) > 0) {
        this._leaf = value;
      }
    }

    return this;
  }

  clone() {
    return new BinaryHeap(this._compare, this._nodes.slice(), this._leaf);
  }

  root() {
    if (this.isEmpty()) {
      return null;
    }
    return this._nodes[0];
  }

  top() {
    return this.root();
  }

  leaf() {
    return this._leaf;
  }

  size() {
    return this._nodes.length;
  }

  isEmpty() {
    return this._nodes.length === 0;
  }

  clear() {
    this._nodes = [];
    this._leaf = null;
  }
}

exports.BinaryHeap = BinaryHeap;
