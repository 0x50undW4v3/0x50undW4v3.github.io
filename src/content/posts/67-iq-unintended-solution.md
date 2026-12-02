---
title: "67 iq (unintended solution)"
published: 2026-09-26
description: "An unintended solve for the 67 iq crackme: recovering the XOR key from the known flag format and an online Sudoku solver."
image: ""
tags: ["CTF", "Reverse Engineering"]
category: "CTF Write-ups"
draft: false
lang: "en"
comment: false
sourceLink: "https://medium.com/@yousseefmohamed18/quick-brain-warm-up-unintended-solution-d145f3a42d84"
---
### Challenge Overview

**Name:** 67 iq  
**Category:** Reverse Engineering  
**Difficulty:** Easy  
**Binary Type:** Linux ELF, x86–64  
**Tools Used:** IDA Pro, Online Sudoku Solver

The program displays a Sudoku puzzle in the terminal and asks you to enter the full 81-digit solution. If your answer is correct, it prints a flag. Otherwise, it simply prints Incorrect.

![](/assets/images/posts/67-iq-unintended-solution/img1.png)

Let’s start reversing using IDA :)

IDA showed a global array, dword_2180, with 81 numbers. Most are 0 (empty sudoku cells), and a handful are the small set of “given” clues you see printed on screen. This array never changes — it’s fixed data from the binary, not something built from your input.

```asm
.rodata:0000000000002180 dword_2180      dd 6 dup(0), 5, 9 dup(0), 1, 7, 2 dup(0), 3, 7 dup(0)
.rodata:0000000000002180                                         ; DATA XREF: main+41↑o
.rodata:0000000000002180                                         ; main+182↑o
.rodata:00000000000021F0                 dd 1, 7 dup(0), 8, 9 dup(0), 6, 0, 7, 4 dup(0), 2, 8 dup(0)
.rodata:0000000000002278                 dd 1, 2, 2 dup(0), 4, 0Ch dup(0), 4, 0
```

I also found another fixed 96-byte array that our input is compared against. We only need the first 81 bytes:

```asm
.rodata:0000000000002120 ; _BYTE byte_2120[96]
.rodata:0000000000002120 byte_2120       db 0B7h, 0F1h, 0Bh, 7Ch, 0F4h, 82h, 2Ch, 27h, 1Dh, 7, 0EDh
.rodata:0000000000002120                                         ; DATA XREF: main+220↑o
.rodata:000000000000212B                 db 54h, 0D8h, 0F1h, 95h, 0AFh, 0B7h, 0F4h, 0Ah, 70h, 0F3h
.rodata:0000000000002135                 db 8Bh, 2Bh, 26h, 1Ah, 7, 0E1h, 5Bh, 0DFh, 0F1h, 9Eh, 0A4h
.rodata:0000000000002140                 db 0B4h, 0F5h, 0Fh, 71h, 0F8h, 83h, 2Bh, 22h, 18h, 0Ah
.rodata:000000000000214A                 db 0E8h, 5Bh, 0DBh, 0F7h, 90h, 0A9h, 0B1h, 0F2h, 9, 7Ch
.rodata:0000000000002154                 db 0F8h, 88h, 2Dh, 22h, 17h, 0Bh, 0EEh, 5Ah, 0D6h, 0F6h
.rodata:000000000000215E                 db 97h, 0AFh, 0BEh, 0F2h, 8, 76h, 0F9h, 8Dh, 2Ch, 27h
.rodata:0000000000002168                 db 1Bh, 9, 0EFh, 5Eh, 0D6h, 0F5h, 95h, 0A9h, 0BFh, 0Fh dup(0)
```

The binary performs a lot of calculations to generate a 16-byte key in v18. It then XORs this key with our input and compares the result against byte_2120 to determine whether our Sudoku solution is correct.

If our input is the correct solution, the program prints the flag. Otherwise, it prints Incorrect.

```c
for ( k = 0; k != 81; ++k )
  {
    if ( (byte_2120[k] ^ v18[(int)k % 16]) != *v7 )
    {
      puts("\nIncorrect.");
      return 1;
    }
    v7 += 4;
  }
```

So the main problem is recovering the 16-byte key.

But there is something interesting: the program uses the **same key** to decode the flag!

```c
for ( m = 0; m != 25; ++m )
    putc(byte_2100[m] ^ v18[(int)m % 16], stdout);
  putc(10, stdout);
```

byte_2100:

```asm
rodata:0000000000002100 byte_2100       db 0F5h, 0B2h, 58h, 33h, 8Bh, 0DBh, 7Ch, 10h, 5Dh, 45h
.rodata:0000000000002100                                         ; DATA XREF: main+285↑o
.rodata:000000000000210A                 db 0B6h, 1Eh, 8Ch, 0C0h, 0A7h, 0E3h, 0E9h, 0A4h, 38h, 27h
.rodata:0000000000002114                 db 0BDh, 0D5h, 7Ch, 71h, 63h
```

I don’t know the key, and I don’t know much about the math being used :(

But that won’t stop me :)

One piece of information I do have is the flag format: CATF{}.

And now the fun begins 🔥

### Recovering the Key

My plan is:

1. XOR the known flag bytes with the corresponding bytes in byte_2100. This gives us some bytes of the key.

2. Build a key array using those known bytes and fill the unknown positions with zeroes.

```python
def build_key():
    key = [0] * 16
    for i in range(len(format)):
        key[i] = byte_2100[i] ^ ord(format[i])

    key[8] = ord('}') ^ byte_2100[8]
    return key
```

Now we have some bytes of the key.

a moment for flag guessers ;)

![](/assets/images/posts/67-iq-unintended-solution/img2.jpeg)

We can try XORing our partially recovered key with byte_2100 and see whether any readable text appears:

```python
flag = ''.join(chr(byte_2100[i] ^ key[i % 16]) for i in range(len(byte_2100)))
print(flag)
#output: CATF{Û|CE¶À§ã_W4RMÕ|q}
```

You may notice that the output contains the word WARM, which also appears in the challenge name, **Quick Brain Warm-Up**.

Also, the two strings have the same length.

Is this the flag?

Maybe.

### Recovering the Sudoku Solution

Now we can use the partially recovered key to recover some of the Sudoku solution.

The plan is:

1. XOR the partially recovered key with the 81-byte encrypted array to recover more Sudoku digits.

2. Use an online Sudoku solver with all the clues we have.

3. Run the binary with the resulting solution and see what happens!

![](/assets/images/posts/67-iq-unintended-solution/img3.jpeg)

Let’s try it :)

![](/assets/images/posts/67-iq-unintended-solution/img4.jpeg)

I entered the solution, but the program returned Incorrect :(

![](/assets/images/posts/67-iq-unintended-solution/img5.jpeg)

Hmm… maybe we misunderstood the input format?

I tried entering the solution again, but this time I flipped the rows and columns.

And...

![](/assets/images/posts/67-iq-unintended-solution/img6.png)

**Yeah, it worked!**

It turns out the expected input is effectively the transposed version of the Sudoku solution.

And the flag?

It’s actually the challenge banner, but written in leetspeak :)

![](/assets/images/posts/67-iq-unintended-solution/img7.jpeg)

Anyway, Here is the sudoku clues builder:

```python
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
format = "CATF{"

byte_2100 = [
    0xF5, 0xB2, 0x58, 0x33, 0x8B, 0xDB, 0x7C, 0x10, 0x5D, 0x45,
    0xB6, 0x1E, 0x8C, 0xC0, 0xA7, 0xE3, 0xE9, 0xA4, 0x38, 0x27,
    0xBD, 0xD5, 0x7C, 0x71, 0x63,
]


def build_key():
    key = [0] * 16
    for i in range(len(format)):
        key[i] = byte_2100[i] ^ ord(format[i])

    key[8] = ord('}') ^ byte_2100[24]
    return key

key = build_key()

sudoku = []
for i in range(len(byte_2120)):
    byte = byte_2120[i] ^ key[i % 16]
    if key[i % 16] != 0:
        sudoku.append(byte)
    else:
        sudoku.append(0)


for i in range(9):
    for j in range(9):
        print(sudoku[i+j*9], end=' ')
    print()
```
