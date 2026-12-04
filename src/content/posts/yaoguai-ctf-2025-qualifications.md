---
title: "Yaoguai CTF 2025 Qualifications"
published: 2025-04-16
description: "My solution for the reverse engineering challenge I solved in Yaoguai CTF 2025 Qualifications."
image: ""
tags: ["CTF", "Reverse Engineering"]
category: "CTF Write-ups"
draft: false
lang: "en"
comment: false
team: "red"
kind: "CTF"
level: "Medium"
---
![](/assets/images/posts/yaoguai-ctf-2025-qualifications/img1.jpg)

Hello everyone, today I’ll share my solution for the reverse engineering challenge i’ve solved in Yaoguai CTF 2025 Qualifications.

It’s my first time in CTF competition and i’m happy that i could solve a medium challenge in reverse engineering.

But first thing I’m happy to announce that we have achieved the 13th place among all teams and first place in our university as Cyb3rTron team, special thanks to all my mates.

### NoTraceAllowed

I used IDA pro and ai tools to solve this challenge.

The first challenge was a Linux binary that takes input and compare it after some manipulations with hardcoded bytes to check whether it’s the correct flag or not.
So, the first thing I did is to check the decompiled code.

```c
void __noreturn start()
{
  signed __int64 v0; // rax
  signed __int64 v1; // rax
  int v2; // edx
  __int64 v3; // rcx
  char v4; // bl
  _BYTE *v5; // rax
  char *v6; // rax
  __int64 i; // rcx
  unsigned __int8 *v8; // rax
  __int64 j; // rcx
  signed __int64 v10; // rax
  signed __int64 v11; // rax

  if ( (ptrace(PTRACE_TRACEME, 0, 0) & 0x80u) == 0LL )
  {
    v0 = sys_write(1u, buf, 0x10u);
    v1 = sys_read(0, byte_403054, 0x50u);
    v3 = 0;
    v4 = byte_403054[14] ^ 0x81;
    if ( (byte_403054[14] ^ 0x81) == 0xED )
    {
      v5 = byte_403054 + 15;
      do
      {
        v4 ^= *v5;
        if ( v4 != byte_403039[v3] )
          goto LABEL_13;
        ++v3;
        ++v5;
      }
      while ( v3 < 5 );
      v6 = byte_403054;
      for ( i = 0; i < 7; ++i )
      {
        if ( (__ROR1__(*v6, 2) ^ 0x3F) + 20 != byte_40303E[i] )
          goto LABEL_13;
        ++v6;
      }
      v8 = (unsigned __int8 *)(byte_403054 + 7);
      for ( j = 0; j < 6; ++j )
      {
        LOWORD(v2) = word_403045[j];
        if ( 8 * (*v8 + 2) != v2 )
          goto LABEL_13;
        ++v8;
      }
      v10 = sys_write(1u, aYouWin, 0xAu);
    }
    else
    {
LABEL_13:
      v11 = sys_write(1u, aWrongFlag, 0xDu);
    }
  }
  exit(0);
}
```

As we can see

The program does the following:

1. **Prompt for Input**: It prints “Enter flag: “ and reads our input.
2. **Check 1**: XOR check on the 15th character (index 14, since arrays start at 0).
3. **Check 2**: XOR chain with `byte_403039` for the next 5 characters.
4. **Check 3**: ROR (rotate right) by 2, then XOR with 0x3F, add 20, and compare with `byte_40303E` for the first 7 characters.
5. **Check 4**: For the next 6 characters (indices 7 to 12), calculate `8 * (char + 2)` and compare with `word_403045`.

If all checks pass, it prints “You Win!”.

![](/assets/images/posts/yaoguai-ctf-2025-qualifications/img2.jpg)

First of all , we need to get the stored data which the program use to complete the checks

```text
.data:0000000000403039 ; char byte_403039[5]
.data:0000000000403039 byte_403039     db 0D9h                 ; DATA XREF: start+79↑r
.data:000000000040303A                 db 0B4h
.data:000000000040303B                 db 0D1h
.data:000000000040303C                 db 0E2h
.data:000000000040303D                 db 0DAh
.data:000000000040303E ; char byte_40303E[7]
.data:000000000040303E byte_40303E     db 0F9h                 ; DATA XREF: start+A9↑r
.data:000000000040303F                 db    7
.data:0000000000403040                 db  75h ; u
.data:0000000000403041                 db  85h
.data:0000000000403042                 db  7Ah ; z
.data:0000000000403043                 db 0B8h
.data:0000000000403044                 db  86h
.data:0000000000403045 ; __int16 word_403045[7]
.data:0000000000403045 word_403045     dw 308h                 ; DATA XREF: start+E2↑r
.data:0000000000403047                 db 0B0h
.data:0000000000403048                 db    1
.data:0000000000403049                 db 0A0h
.data:000000000040304A                 db    3
.data:000000000040304B                 db 0A8h
.data:000000000040304C                 db    1
.data:000000000040304D                 db 0B8h
.data:000000000040304E                 db    1
.data:000000000040304F                 db  88h
.data:0000000000403050                 db    3
.data:0000000000403051                 db    8
.data:0000000000403052                 db    3
.data:0000000000403052 _data           ends
.data:0000000000403052
```

I know it seems difficult to read and understand the program , so i used deepseek to make it simple.

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>

// Data from the decompiled program
const uint8_t byte_403039[5] = {0xD9, 0xB4, 0xD1, 0xE2, 0xDA};
const uint8_t byte_40303E[7] = {0xF9, 0x07, 0x75, 0x85, 0x7A, 0xB8, 0x86};
const uint16_t word_403045[6] = {0x0308, 0x01B0, 0x03A0, 0x01A8, 0x01B8, 0x0388};

// Rotate right helper function
uint8_t __ROR1__(uint8_t value, int shift) {
    return (value >> shift) | (value << (8 - shift));
}

int main() {
    char input[80];  // 0x50 bytes buffer
    char buf[16] = "Enter flag: ";  // Assuming this is the prompt
    
    printf("%.16s", buf);  // Print first 16 chars of buf
    
    if (fgets(input, sizeof(input), stdin)) {
        // Check 1: XOR check starting at byte 14
        uint8_t v4 = input[14] ^ 0x81;
        int valid = (v4 == 0xED);
        
        if (valid) {
            // Check 2: XOR chain with byte_403039
            for (int i = 0; i < 5 && valid; i++) {
                v4 ^= input[15 + i];
                if (v4 != byte_403039[i]) {
                    valid = 0;
                }
            }
            
            // Check 3: ROR + XOR check for first 7 bytes
            for (int i = 0; i < 7 && valid; i++) {
                if ((__ROR1__(input[i], 2) ^ 0x3F) + 20 != byte_40303E[i]) {
                    valid = 0;
                }
            }
            
            // Check 4: 8*(x+2) check for next 6 bytes
            for (int i = 0; i < 6 && valid; i++) {
                if (8 * (input[7 + i] + 2) != word_403045[i]) {
                    valid = 0;
                }
            }
            
            if (valid) {
                printf("You Win!\n");
                return 0;
            }
        }
    }
    
    printf("Wrong Flag\n");
    return 0;
}
```

Now let’s dive into the solution ;)

Since we know that the XOR is symmetric, we can get the needed input by XORing 0xED with 0x81 which will give 0x6c which is l.

Check 1: XOR Validation (Byte 14)

```c
uint8_t v4 = input[14] ^ 0x81;
valid = (v4 == 0xED);
```

**Solution:**

```text
input[14] = 0xED ^ 0x81 = 0x6C ('l')
```

### Check 2: XOR Chain (Bytes 15–19)

```c
for (int i = 0; i < 5; i++) {
    v4 ^= input[15 + i];
    if (v4 != byte_403039[i]) valid = 0;
}
```

**Given Data:**
`{0xD9, 0xB4, 0xD1, 0xE2, 0xDA}`

**Solution:**

1. `input[15] = 0xED ^ 0xD9 = 0x34 ('4')`
2. `input[16] = 0xD9 ^ 0xB4 = 0x6D ('m')`
3. `input[17] = 0xB4 ^ 0xD1 = 0x65 ('e')`
4. `input[18] = 0xD1 ^ 0xE2 = 0x33 ('3')`
5. `input[19] = 0xE2 ^ 0xDA = 0x38 ('8')`

**Result:** `4me38`

### Check 3: ROR+XOR (Bytes 0–6)

```c
if ((__ROR1__(input[i], 2) ^ 0x3F) + 20 != byte_40303E[i]) valid = 0;
```

**Given Data:**
`{0xF9, 0x07, 0x75, 0x85, 0x7A, 0xB8, 0x86}`

**Solution Steps:**

1. Compute `(__ROR1__(input[i], 2) = (byte_40303E[i] - 20) ^ 0x3F`
2. Reverse ROR with ROL (rotate left by 2)

**Calculations:**

```text
i byte_40303E -20 ^0x3F ROL(2) Char
0   0xF9      0xE5 0xDA 0x6B  'k'
1   0x07      0xF3 0xCC 0x33  '3'
2   0x75      0x61 0x5E 0x7A  'z'
3   0x85      0x71 0x4E 0x39  '9'
4   0x7A      0x66 0x59 0x65  'e'
5   0xB8      0xA4 0x9B 0x6E  'n'
6   0x86      0x72 0x4D 0x35  '5'
```

**Result:** `k3z9en5`

### Final Flag Construction

Combining all parts:

- `input[0..6] = "k3z9en5"`
- `input[7..12] = "_4r35o"`
- `input[14] = 'l'`
- `input[15..19] = "4me38"`

Since `input[13]` is unchecked, we assume it is part of the flag (e.g., an underscore `_` for readability).

### Final Flag:

```text
k3z9en5_4r35o_l4me38
```

### Verification

1. **Length**: 20 bytes (`0..19`).
2. **No extra newline**: Ensure `fgets` doesn't append `\n`.
3. **All checks pass**:

- XOR check on `input[14] = 'l'` ✔
- XOR chain on `"4me38"` ✔
- ROR + XOR on `"k3z9en5"` ✔
- Arithmetic check on `"_4r35o"` ✔

When you input “`k3z9en5_4r35o_l4me38`” you get the response “You Win!”.

Since the format of flag is “YAO{flag}”

The final result is : “YAO{k3z9n5_4r35o_l4me38}”

![](/assets/images/posts/yaoguai-ctf-2025-qualifications/img3.jpg)

Thanks for your time ;)
