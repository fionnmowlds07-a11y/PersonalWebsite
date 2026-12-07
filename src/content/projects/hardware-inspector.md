---
title: "Hardware Inspector"
order: 6
summary: "A Java command-line tool that reads CPU, cache, memory, PCI and USB details straight from Linux /proc and /sys, and measures the cache hierarchy from inside the JVM."
role: "Team project for the Computer Architecture module at the University of Limerick, 2026."
tech: "Java 17, Linux /proc and /sys, multithreading"
highlight: "Stride and working-set tests detect the cache line size and cache boundaries, and a multithreaded matrix multiplication benchmark is compared against Amdahl's law. Output is a full report, an interactive menu or an exported HTML page."
liveUrl: ""
repoUrl: ""
---

## What it does

The program reads the hardware of the Linux machine it runs on and prints a report: the CPU and the use of each core, the caches, memory, and every PCI and USB device. It can print the full report, export it as an HTML page, or run as a menu where you pick one section at a time.

It also measures the machine as well as reading it. Stride and working-set tests find the cache line size and where each cache level ends, and a benchmark tests how well matrix multiplication speeds up across threads.

## My part

We were a team of four, working on feature branches with pull requests. I wrote:

- **PCI and USB.** Scanning every device, looking up vendor and device names in the pci.ids and usb.ids lists, and falling back to the raw hex ID when a name is missing. The PCI report sorts devices by address and by vendor and counts them per vendor and class. The USB report prints in the same style as `lsusb` and labels the root hubs.
- **The parallel benchmark.** It multiplies two 800 × 800 matrices on 1, 2, 4, 8 and 16 threads. Each thread works out its own rows of the answer, so no two threads write to the same place and no locks are needed. It runs once as a warm-up so Java has compiled the code first, works out the sequential part of the program from the 2-thread run, and prints the measured speedup next to what Amdahl's law predicts.
- **The memory report.** I fixed it showing 100% in use when the memory information was missing, and added a one-line summary of how much RAM is in use.
- **The HTML report.**

My teammates wrote the CPU and cache sections, including the cache tests.
