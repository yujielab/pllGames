# Cuven Hamburger · 码头对决（Pier Showdown）

iPhone / iPad 上的双人对战游戏。两家汉堡店隔着海湾做同样的订单，每端出一个汉堡，潮水就往对面涌一截；做得越好，推得越多。
三分钟里把潮水一口气推到底就当场获胜，否则看最后水在哪边。做得好还能攒到恶作剧：海鸥来叼肉、墨鱼喷墨、大浪掀翻灶台、活鱼糊脸。

- 只和朋友打：开一间房，发链接或报六位数字，不用注册。
- 没有朋友在线时，可以和电脑练习（三个难度），也有上手教学。
- 中文 / English，竖起 iPad、折叠屏开合、左手模式、朗读（VoiceOver）、少晃动都支持。
- 没有广告、内购、统计，也不要任何权限。画面、音效、音乐全部由本仓库里的代码画出和合成。

## 装到自己的手机上

需要一台装有 Xcode 27 的 Mac，iPhone 或 iPad 系统为 iOS 17 以上。免费的 Apple 账号就够，装上后 7 天内有效，到期再装一次。

1. 在仓库页面点 Code → Download ZIP，解压后打开 `CuvenHamburger.xcodeproj`。Xcode 如果问要装哪些平台，勾上 iOS。
2. 用线连上手机，解锁，在手机上点「信任」。第一次还要打开手机的「设置 → 隐私与安全性 → 开发者模式」，手机会重启一次。这个开关要等手机连上 Xcode 才会出现（[苹果的说明](https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device)）。
3. 在 Xcode 左侧选中最上面的项目 → TARGETS 里的 CuvenHamburger → Signing & Capabilities → **先点上面那排 All / Debug / Release / MyPhone 里的 MyPhone**，再把 Team 选成自己的 Apple 账号。
   用免费账号时不要在 All 或 Release 里选：它会占住上架要用的包名 `com.cuven.hamburger`，以后换成付费账号就登记不了（[别人遇到的例子](https://developer.apple.com/forums/thread/843925)）。
4. 如果提示 Bundle Identifier 被占用，在同一页把 `com.cuven.hamburger.dev` 改成自己的，例如 `com.<你的名字>.hamburger`。
5. 窗口顶部左边选 CuvenHamburger，右边选中自己的手机，按 ▶︎。第一次要编译几分钟。
6. 手机提示「不受信任的开发者」时，在「设置 → 通用 → VPN 与设备管理」里信任自己的账号，再点一次图标。

两台手机各装一次就能对战：一边点「约朋友」，另一边点「进房间」输入六位数字。
这样装上的和上架的是同一个游戏，只差一处：点房间链接会先打开网页，再按网页上的「打开游戏」进来。

### 没有 Mac：用 IPA 安装

`.ipa` 在 GitHub 上打：仓库页面 → Actions → IPA → Run workflow，跑完登录 GitHub，在那一页底部的 Artifacts 里下载 `CuvenHamburger-unsigned`，解压得到 `.ipa`。
这个包没有签名，要用自己的 Apple 账号签一次才能装，免费账号就行。它的包名是 `com.cuven.hamburger.dev`，怎么签都不会占住上架要用的名字。

用 [Sideloadly](https://sideloadly.io)（Windows 7 以上，或 macOS 10.12 以上）：

1. 装好 Sideloadly。Windows 上还要装苹果网站上的 iTunes 和 iCloud，微软商店里的版本不行（[说明](https://sideloadly.io/faq)）。
2. 用线连上手机，解锁，在手机上点「信任」。
3. 把 `.ipa` 拖进 Sideloadly，填自己的 Apple 账号，按 Start。
4. 手机上打开「设置 → 隐私与安全性 → 开发者模式」，再到「设置 → 通用 → VPN 与设备管理」里信任自己的账号。

也可以用爱思助手：工具箱 → IPA 签名 → 添加 IPA 文件 → 使用 Apple ID 签名 → 开始签名 → 打开已签名 IPA 位置 → 使用爱思助手安装（[图文步骤](https://lzw.me/a/ios-i4-ipa-appleid-sign.html)）。
免费账号签的 7 天后打不开，用同一个账号再装一次就行；一台手机最多同时装 3 个这样的 App。这些工具会要你的 Apple 账号密码，不放心就另外注册一个账号专门用来签名。

### 让朋友从 TestFlight 装

有付费的 Apple Developer 账号时，同一个流程还能签名并送上 TestFlight，要准备什么写在 [docs/release.md](docs/release.md)。

## 仓库里有什么

| 目录 | 内容 |
|---|---|
| `App/` | iOS 外壳：窗口、触感、声音播放、图片和音频资源 |
| `Game/` | 游戏本体（Swift 包）：`CuvenCore` 是规则、协议和文字，不依赖苹果框架；`CuvenGame` 是用 SpriteKit 写的画面 |
| `Server/` | 联机服务器：一个 Cloudflare Worker，每个房间一个 Durable Object，负责时钟、订单和胜负 |
| `rules/` | 两边共用的数值 `rules.json`，以及让 Swift 与服务器结果一致的测试数据 |
| `Art/` | 画图的代码。`node export.mjs <组>` 重画一组图片 |
| `Audio/` | 合成音效和音乐的代码 |
| `Preview/` | 不用 Mac 就能在浏览器里跑整个游戏的开发工具，也负责截图、录像和机器人玩家；`publish.mjs` 把它打包成一个可以直接打开的试玩网页（只能和电脑打） |
| `docs/` | 上架资料和发布前要做的事 |

## 检查

```sh
cd Game && swift test                     # 规则、协议、文字、版面
cd Server && npm ci && npm run check && npm test
python3 Art/fonts.py --check && python3 Art/texts.py   # 字体里有没有缺字，文字有没有毛病
cd Preview && ./build.sh && node cases.mjs             # 两台手机的三十多种情形：断线、来电、同时按、版本不同……
```

每次推送后，GitHub Actions 会在 Mac 上编译，并在 iPhone、iPhone Duo、iPad 模拟器里跑一遍。

## 服务器

线上地址 `https://burger.cuven.us`，写在 `Flow.home`（`Game/Sources/CuvenGame/Flow.swift`）、项目设置 `LINK_HOST` 和 `Server/wrangler.jsonc`。
发布：`cd Server && npm ci && npx wrangler deploy`。更新会等房间空下来再生效，不会打断正在进行的对局。

## 许可

字体 Lilita One、Grandstander、站酷快乐体按 SIL Open Font License 1.1 使用，许可文本在 `Art/fonts/`。
