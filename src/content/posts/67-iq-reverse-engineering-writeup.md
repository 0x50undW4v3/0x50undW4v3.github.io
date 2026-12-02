---
title: "67 iq: Reverse Engineering Writeup"
published: 2026-09-25
description: "Reversing the 67 iq crackme: a fake sudoku check, a hand-rolled hash and an LCG keystream, rebuilt in Python."
image: ""
tags: ["CTF", "Reverse Engineering"]
category: "CTF Write-ups"
draft: false
lang: "en"
comment: false
sourceLink: "https://medium.com/@yousseefmohamed18/quick-brain-warm-up-reverse-engineering-writeup-f9ab630bb721"
---
![](/assets/images/posts/67-iq-reverse-engineering-writeup/img1.jpeg)

### Challenge Overview

- **Name:** 67 iq
- **Category:** Reverse engineering / crackme
- **Difficulty:** Easy
- **Binary type:** Linux ELF, x86–64
- **Tools used:** IDA Pro

The program shows a sudoku puzzle in the terminal. It asks you to type in the full 81-digit solution. If your answer is correct, it prints a flag. If it’s wrong, it just says “Incorrect.”

At first this looks like a real sudoku-solving challenge. It is not. The program never actually checks if your grid follows sudoku rules. It only checks if your digits match one secret, pre-computed answer. That answer (and the flag) is baked into the binary using some math tricks. Our job was to find that math and redo it in Python.

![](/assets/images/posts/67-iq-reverse-engineering-writeup/img2.png)

### My Plan

The first idea was: “It’s a sudoku, so maybe I should just write a sudoku solver and feed it guesses.” That plan didn’t survive first contact with the code.

Opening the binary in IDA Pro and decompiling main showed that the “checking” logic doesn’t look at sudoku rules at all — no row/column/box checks anywhere. Instead, it:

Builds some kind of scrambled number from the puzzle’s given clues.

Uses that number to generate a short list of “random-looking” bytes.

Compares your input, byte by byte, against some fixed data XORed with those bytes.

![](/assets/images/posts/67-iq-reverse-engineering-writeup/img3.png)

### Step-by-Step Analysis

### 1. Finding the puzzle data

IDA showed a global array, dword_2180, with 81 numbers. Most are 0 (empty sudoku cells), and a handful are the small set of “given” clues you see printed on screen. This array never changes — it’s fixed data from the binary, not something built from your input.

```asm
.rodata:0000000000002180 dword_2180      dd 6 dup(0), 5, 9 dup(0), 1, 7, 2 dup(0), 3, 7 dup(0)
.rodata:0000000000002180                                         ; DATA XREF: main+41↑o
.rodata:0000000000002180                                         ; main+182↑o
.rodata:00000000000021F0                 dd 1, 7 dup(0), 8, 9 dup(0), 6, 0, 7, 4 dup(0), 2, 8 dup(0)
.rodata:0000000000002278                 dd 1, 2, 2 dup(0), 4, 0Ch dup(0), 4, 0
```

### 2. The first loop — turning the puzzle into one number

```c
v12 = -1412623820;
for (v11 = 0; v11 != 81; v11++) {
v13 = 33*v12 + v11 + 7*dword_2180[v11];
v12 = (v13 >> 13) ^ v13;
}
```

In plain words: start with a fixed “magic” number. Then, for each of the 81 puzzle cells, mix the current number with the cell’s position and its value, using multiply, add, shift, and XOR. This is a simple hand-rolled hash function. Because it only reads the fixed puzzle clues, it always produces the exact same 32-bit result every time the program runs.

### 3. The second loop — turning that number into a 16-byte “key”

```c
for (i = 0; i < 16; i++) {
v12 = 1103515245*v12 + 12345;
v18[i] = (v12 >> 16) & 0xFF;
}
```

This is a classic LCG (linear congruential generator) — the same style of formula old C libraries used for rand(). It’s run 16 times, and each time it keeps one byte from the middle of the new number. The result is a 16-byte “keystream,” stored in v18.

### 4. The comparison — where the flag actually lives

```c
for (k = 0; k < 81; k++) {
if ((byte_2120[k] ^ v18[k % 16]) != input[k])
// "Incorrect."
}
for (m = 0; m < 25; m++) {
putc(byte_2100[m] ^ v18[m % 16], stdout); // prints the flag
}
```

byte_2120 (81 bytes) and byte_2100 (25 bytes) are two more fixed arrays sitting in the binary. The program compares your input against byte_2120 XORed with the repeating 16-byte keystream — and only if that matches does it print byte_2100 XORed with the same keystream, character by character. That second XOR is literally how the flag gets printed.

Since v18 never depends on your input, we don’t need to be right by trial and error. We can compute v18 ourselves in Python and skip straight to the answer.

### Key Findings

The “sudoku check” never validates sudoku rules — it’s just an XOR comparison.

The only thing that decides the correct answer is dword_2180 (the fixed clues), not anything you type.

The 16-byte keystream v18 is reused (repeated) to cover 81 solution bytes and 25 flag bytes — like a repeating-key XOR cipher.

Both the “correct solution” and the flag are just fixed_bytes XOR keystream.

### Getting the Flag

Here is the Python that rebuilds the same math IDA showed us, and prints the flag:

```python
MASK32 = 0xFFFFFFFF

# Fixed puzzle clues from dword_2180 (0 = empty cell)
dword_2180 = (
    [0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 7, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0] +
    [1, 0, 0, 0, 0, 0, 0, 0, 8, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 0, 7, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0] +
    [1, 2, 0, 0, 4] + [0] * 12 + [4, 0]
)

# Fixed ciphertext for the solution (first 81 of 96 bytes in the binary)
byte_2120 = [
    0xB7, 0xF1, 0x0B, 0x7C, 0xF4, 0x82, 0x2C, 0x27, 0x1D, 0x07, 0xED,
    0x54, 0xD8, 0xF1, 0x95, 0xAF, 0xB7, 0xF4, 0x0A, 0x70, 0xF3,
    0x8B, 0x2B, 0x26, 0x1A, 0x07, 0xE1, 0x5B, 0xDF, 0xF1, 0x9E, 0xA4,
    0xB4, 0xF5, 0x0F, 0x71, 0xF8, 0x83, 0x2B, 0x22, 0x18, 0x0A,
    0xE8, 0x5B, 0xDB, 0xF7, 0x90, 0xA9, 0xB1, 0xF2, 0x09, 0x7C,
    0xF8, 0x88, 0x2D, 0x22, 0x17, 0x0B, 0xEE, 0x5A, 0xD6, 0xF6,
    0x97, 0xAF, 0xBE, 0xF2, 0x08, 0x76, 0xF9, 0x8D, 0x2C, 0x27,
    0x1B, 0x09, 0xEF, 0x5E, 0xD6, 0xF5, 0x95, 0xA9, 0xBF,
]

# Fixed ciphertext for the flag (first 25 of 32 bytes in the binary)
byte_2100 = [
    0xF5, 0xB2, 0x58, 0x33, 0x8B, 0xDB, 0x7C, 0x10, 0x5D, 0x45,
    0xB6, 0x1E, 0x8C, 0xC0, 0xA7, 0xE3, 0xE9, 0xA4, 0x38, 0x27,
    0xBD, 0xD5, 0x7C, 0x71, 0x63,
]

def build_keystream():
    # Stage 1: fold the fixed puzzle clues into one 32-bit seed
    v12 = (-1412623820) & MASK32
    for v11 in range(81):
        v13 = (33 * v12 + v11 + 7 * dword_2180[v11]) & MASK32
        v12 = (v13 >> 13) ^ v13
        v12 &= MASK32

    # Stage 2: run 16 rounds of the LCG, keep the middle byte each time
    v18 = []
    for _ in range(16):
        v12 = (1103515245 * v12 + 12345) & MASK32
        v18.append((v12 >> 16) & 0xFF)
    return v18

def main():
    v18 = build_keystream()

    # Rebuild the accepted solution: fixed ciphertext XOR keystream
    digits = [byte_2120[k] ^ v18[k % 16] for k in range(81)]
    print("Accepted solution:")
    for r in range(9):
        print("".join(str(d) for d in digits[r*9:(r+1)*9]))

    # Rebuild the flag the exact same way
    flag = bytes(byte_2100[m] ^ v18[m % 16] for m in range(25))
    print("\nFlag:", flag.decode())

if __name__ == "__main__":
    main()
```

**Running it:**

![](/assets/images/posts/67-iq-reverse-engineering-writeup/img4.png)

### Final Thoughts

![](/assets/images/posts/67-iq-reverse-engineering-writeup/img5.png)
