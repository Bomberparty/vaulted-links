# Vaulted File Links 🔗🗄️

> **A 17-hour journey into the abyss of serverless file sharing**
> 
> *Spoiler alert: It didn't end well*

## 🚨 Disclaimer: This Project is Mostly Abandoned 🚨

After 17 consecutive hours of battling browser APIs, encryption schemes, and the fundamental laws of physics, I've decided that sometimes the cloud is... actually fine. This repository stands as a monument to ambition and the harsh reality of browser limitations.

## What Madness Is This?

I had a dream: **encrypted, serverless, cross-device file sharing** using only static websites. No servers, no middlemen, just pure browser magic. How hard could it be?

**Turns out: EXTREMELY HARD.**

This is my attempt to create a system where you can:
- Create "vaults" (local folders with special metadata)
- Generate shareable links to files within those vaults
- Access those links from any device (theoretically)
- All without a central server

## ⚠️ The Cold, Hard Truth ⚠️

### Browser Support? More Like Browser "We're Not Sure"
- Chromium 86+ on desktop (maybe)
- Chromium 132+ on mobile (good luck with that)
- Tauri v2? ❌ Nope
- Apache Cordova? ❌ Nope
- Your hopes and dreams? ❌ Definitely nope

I tried packaging this with everything short of carrier pigeons. The File System Access API is like a mythical creature - people say it exists, but good luck finding it in the wild.

### "Features" (I Use This Term Loosely)

- ✅ **Sharing permanent links** - to people who already have access to the vault (so... why?)
- ✅ **Opening text files!** - other file types might crash your browser and delete your vaults (YAY!)
- ✅ **Theme switching** - because when everything else fails, at least we can be depressed in dark mode
- ❌ **Export/Import data** - "Coming soon" (aka "never coming")

## How It (Theoretically) Works

1. Create a `.linker.metadata.json` file with a vault ID
2. Use the browser's folder picker to "add" the vault
3. Generate links using vault ID + encrypted file paths
4. Pray to the browser gods that permissions work
5. Watch in horror as non-text files crash everything

The encryption scheme: file path XOR'd with vault ID → base64. Because why use proven cryptography when you can reinvent the wheel poorly?

## Known Issues (Where Do I Even Begin?)

- Permission nightmares that would make Kafka proud
- Non-text files cause browser meltdowns
- Vaults disappear faster than my motivation
- The crushing realization that this entire approach is fundamentally flawed
- I spent 17 hours on this instead of touching grass

## Building This Monument to Poor Life Choices

### Prerequisites
- A Chromium-based browser (because we hate freedom)
- Node.js
- A high tolerance for disappointment

### Installation
```bash
npm install
npm run dev
```

### Deployment
You can host this on any static hosting service! Not that you should! But you can!

- Netlify
- Vercel 
- GitHub Pages
- Your own server (ironic, I know)

**The latest version is "conveniently" hosted on [Codeberg Pages](https://brpxd.codeberg.page/vaulted-links)!** Feel free to visit and experience the breathtaking functionality of... absolutely nothing working due to CORS restrictions. Because what's more fun than a file system access app that can't access file systems from a website? It's like a car that refuses to drive on roads - truly innovative!

## Want to Contribute? (Why?!)

I've mostly abandoned this project, but I'll occasionally look at PRs. Even "vibe-developed" (AI-generated) PRs are welcome if you can provide a coherent explanation of what you're fixing.

**Life pro tip:** You can ask AI to write the justification for your AI-generated PR! We've reached peak meta!

## Shout Out to Actual Working Solutions

Massive props to [Round-Sync](https://github.com/newhinton/Round-Sync) for actually making rclone work on Android. If you want encrypted storage that actually functions, go give that project a star and consider contributing. It's everything this project wishes it could be.

## The Sad Conclusion

In the end, I returned to using regular cloud storage and just sending direct links to files. Sometimes the simple solution is the right one. Sometimes trying to build serverless P2P file sharing in a browser is like trying to perform heart surgery with a spork.

This project represents 17 hours of my life that I'll never get back. May it serve as a cautionary tale for future developers: **just use the cloud, it's fine.**

---

*If you're reading this, go outside. Touch grass. Call a friend. Don't be like me.*