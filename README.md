# 咩咩跨年夜 🐑 · 给你占了个看烟花的好位置

[去广场看烟花](https://zlq228.github.io/new-year-fireworks/)

一场由小绵羊和计算器主持的互动跨年夜。你戴着蓝耳机，前面那只羊戴着红耳机。广场这么大，你往哪边挤，它就往哪边挪。

## 本地运行

装好 Node.js 和 npm 后，在仓库根目录运行以下命令。

```sh
npm ci
npm run build
```

用浏览器打开 `dist/index.html` 就能玩。图片、音乐和脚本都打包在这个文件里，离线也可以打开。中文播报使用设备的语音引擎，台词同时显示在画面上。

## 怎么玩

1. 点「去我的位置」，再点人群里发光的空位。也可以左右滑动，或使用键盘方向键。
2. 看见前排举起屏幕时，点它放大。
3. 倒数结束后按等号。烟花放完，还可以再按几次。

想直接看结尾，可以在浏览器地址末尾加上 `#ending`。

## 奶羊的跨年照

<a href="assets/nailong-sheep.png">
  <img src="assets/nailong-sheep.png" width="320" alt="奶羊围着红围巾，举着 2027 金色手牌，在烟花下歪头笑">
</a>

[查看 PNG 原图（1122 × 1402）](assets/nailong-sheep.png)

## 项目文件

场景和交互在 `src/main.js`，小羊的三维模型和动作在 `src/flock.js`，页面样式在 `src/index.template`。脚本 `build.cjs` 用 esbuild 打包，三维角色由 Three.js 绘制。生成的网页包含 Three.js 的许可声明。

广场背景由图片生成工具制作，原始提示词保存在 `assets/prompt.txt`。现场音乐和人群声由 Sound 生成，音频文件为 `assets/ambient.m4a`。
