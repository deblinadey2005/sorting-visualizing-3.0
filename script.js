let array = [];
let isPaused = false;
let pausePromise = null;
let resume = null;
let isSorting = false;
const container = document.getElementById("barContainer");
const delay = ms => new Promise(res => setTimeout(res, ms));

async function checkPause() {
  while (isPaused) {
    await new Promise(r => setTimeout(r, 100));
  }
}

function togglePause() {
  isPaused = !isPaused;
  const btn = document.getElementById("pauseBtn");
  btn.textContent = isPaused ? "Resume" : "Pause";
}

function generateArray() {
  array = [];
  container.innerHTML = "";
  const size = getArraySize();
  for (let i = 0; i < size; i++) {
    let value = Math.floor(Math.random() * 300) + 20;
    array.push(value);
    const bar = document.createElement("div");
    bar.classList.add("bar");
    bar.style.height = `${value}px`;
    // add a label inside the bar
    const label = document.createElement("div");
    label.classList.add("bar-label");
    label.textContent = value;
    bar.appendChild(label);
    container.appendChild(bar);
  }
  adjustBarWidths();
}

function getArraySize() {
  const el = document.getElementById('sizeRange');
  return el ? parseInt(el.value, 10) : 50;
}

function onSizeChange(val) {
  const display = document.getElementById('sizeValue');
  if (display) display.textContent = val;
  if (!isSorting) {
    generateArray();
  }
}

function adjustBarWidths() {
  const bars = document.querySelectorAll('.bar');
  const size = bars.length;
  if (!size) return;
  const containerWidth = Math.max(100, Math.floor(container.getBoundingClientRect().width - 20));
  const marginEach = 2; // approximate left+right per bar
  const marginTotal = size * marginEach;
  const width = Math.max(4, Math.floor((containerWidth - marginTotal) / size));
  bars.forEach(b => b.style.width = `${width}px`);
}

window.addEventListener('resize', () => {
  adjustBarWidths();
});

async function sort() {
  const algo = document.getElementById("algo").value;
  isSorting = true;
  disableControls(true);
  if (algo === "bubble") await bubbleSort();
  else if (algo === "selection") await selectionSort();
  else if (algo === "insertion") await insertionSort();
  else if (algo === "merge") await mergeSort(0, array.length - 1);
  else if (algo === "quick") await quickSort(0, array.length - 1);
  markSorted();
  disableControls(false);
  isSorting = false;
}

function disableControls(flag) {
  // disable buttons, selects, and the range input while sorting, but keep pause enabled
  document.querySelectorAll("button, select, input[type=range]").forEach(el => {
    if (el.id === "pauseBtn") {
      el.disabled = false;
      return;
    }
    el.disabled = flag;
  });
}

// ========== SORTING ALGORITHMS ========== //

async function bubbleSort() {
  const bars = document.querySelectorAll(".bar");
  for (let i = 0; i < array.length - 1; i++) {
    for (let j = 0; j < array.length - i - 1; j++) {
      await checkPause();
      bars[j].classList.add("active");
      bars[j + 1].classList.add("active");
      if (array[j] > array[j + 1]) {
        await swap(bars, j, j + 1);
      }
      await delay(50);
      bars[j].classList.remove("active");
      bars[j + 1].classList.remove("active");
    }
    bars[array.length - i - 1].classList.add("sorted");
  }
  bars[0].classList.add("sorted");
}

async function selectionSort() {
  const bars = document.querySelectorAll(".bar");
  for (let i = 0; i < array.length; i++) {
    let min = i;
    bars[i].classList.add("active");
    for (let j = i + 1; j < array.length; j++) {
      await checkPause();
      bars[j].classList.add("active");
      if (array[j] < array[min]) min = j;
      await delay(50);
      bars[j].classList.remove("active");
    }
    await swap(bars, i, min);
    bars[i].classList.remove("active");
    bars[i].classList.add("sorted");
  }
}

async function insertionSort() {
  const bars = document.querySelectorAll(".bar");
  for (let i = 1; i < array.length; i++) {
    let key = array[i];
    let j = i - 1;
    while (j >= 0 && array[j] > key) {
      await checkPause();
      bars[j + 1].style.height = `${array[j]}px`;
      const lbl = bars[j + 1].querySelector('.bar-label');
      if (lbl) lbl.textContent = array[j];
      array[j + 1] = array[j];
      j--;
      await delay(60);
    }
    array[j + 1] = key;
    bars[j + 1].style.height = `${key}px`;
    const lbl2 = bars[j + 1].querySelector('.bar-label');
    if (lbl2) lbl2.textContent = key;
  }
}

async function mergeSort(l, r) {
  if (l >= r) return;
  const m = Math.floor((l + r) / 2);
  await mergeSort(l, m);
  await mergeSort(m + 1, r);
  await merge(l, m, r);
}

async function merge(l, m, r) {
  let left = array.slice(l, m + 1);
  let right = array.slice(m + 1, r + 1);
  const bars = document.querySelectorAll(".bar");
  let i = 0, j = 0, k = l;
  while (i < left.length && j < right.length) {
    await checkPause();
    bars[k].classList.add("active");
    await delay(60);
    if (left[i] <= right[j]) {
      array[k] = left[i++];
    } else {
      array[k] = right[j++];
    }
    bars[k].style.height = `${array[k]}px`;
    const lblk = bars[k].querySelector('.bar-label');
    if (lblk) lblk.textContent = array[k];
    bars[k].classList.remove("active");
    k++;
  }
  while (i < left.length) {
    await checkPause();
    array[k] = left[i++];
    bars[k].style.height = `${array[k]}px`;
    const lb = bars[k].querySelector('.bar-label');
    if (lb) lb.textContent = array[k];
    k++;
  }
  while (j < right.length) {
    await checkPause();
    array[k] = right[j++];
    bars[k].style.height = `${array[k]}px`;
    const lb2 = bars[k].querySelector('.bar-label');
    if (lb2) lb2.textContent = array[k];
    k++;
  }
}

async function quickSort(low, high) {
  if (low < high) {
    await checkPause();
    let pi = await partition(low, high);
    await quickSort(low, pi - 1);
    await quickSort(pi + 1, high);
  }
}

async function partition(low, high) {
  const bars = document.querySelectorAll(".bar");
  let pivot = array[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    await checkPause();
    bars[j].classList.add("active");
    if (array[j] < pivot) {
      i++;
      await swap(bars, i, j);
    }
    await delay(60);
    bars[j].classList.remove("active");
  }
  await swap(bars, i + 1, high);
  return i + 1;
}

async function swap(bars, i, j) {
  [array[i], array[j]] = [array[j], array[i]];
  bars[i].style.height = `${array[i]}px`;
  bars[j].style.height = `${array[j]}px`;
  // update labels if present
  const li = bars[i].querySelector('.bar-label');
  const lj = bars[j].querySelector('.bar-label');
  if (li) li.textContent = array[i];
  if (lj) lj.textContent = array[j];
  await delay(50);
}

function markSorted() {
  document.querySelectorAll(".bar").forEach(b => b.classList.add("sorted"));
}

// Initialize
generateArray();
