# Cuven Hamburger · 码头对决（Pier Showdown）

![两个厨师隔着一个大汉堡互相瞪眼，海鸥站在汉堡上](Server/public/og.jpg)

iPhone / iPad 上的双人对战游戏。两家汉堡店隔着海湾做同样的订单，每端出一个汉堡，潮水就往对面涌一截；做得越好，推得越多。
三分钟里把潮水一口气推到底就当场获胜，否则看最后水在哪边。做得好还能攒到恶作剧：海鸥来叼肉、墨鱼喷墨、大浪掀翻灶台、活鱼糊脸。

- 只和朋友打：开一间房，发链接或报六位数字，不用注册。
- 没有朋友在线时，可以和电脑练习（三个难度），也有上手教学。
- 中文 / English，竖起 iPad、折叠屏开合、左手模式、朗读（VoiceOver）、少晃动都支持。
- 没有广告、内购、统计，也不要任何权限。画面、音效、音乐全部由本仓库里的代码画出和合成。

## 装到自己的手机上

还没有上架，App Store 里搜不到，要自己装。iPhone 或 iPad 的系统要 iOS 17 以上。选一种办法：

| 你有 | 办法 | 多久要重装 |
|---|---|---|
| Windows 电脑，或者任何一台 Mac | [用 IPA 安装](#用-ipa-安装)，免费，下载的东西最少 | 7 天 |
| M1 或更新的 Mac | [用 Xcode 安装](#用-xcode-安装)，免费，用的是苹果自己的工具 | 7 天 |
| 付费的 Apple 开发者账号 | [从 TestFlight 安装](docs/release.md#送上-testflight)，不用接线，朋友也能装 | 90 天 |

两台手机都装上就能对战：一边点「约朋友」，另一边点「进房间」输入六位数字。
用前两种办法装的和上架的是同一个游戏，只差一处：点房间链接会先打开网页，再点网页上的「进朋友的房间」进来。

这些步骤照苹果和各个工具的说明写成，还没有用真手机从头走过一遍。

### 用 IPA 安装

先拿安装包：登录 GitHub（任何账号都行）→ 仓库页面 → Actions → 左边的 IPA → 最上面那条打绿勾的 → 页面最下面的 Artifacts → `CuvenHamburger-unsigned`（131 MB）。下载后解压，得到 `.ipa`。不要拿下面旧的那几条，里面是上架要用的包名。
安装包只留 30 天。过期了，就由仓库主人点 Run workflow，在弹出的小框里再点一次绿色的 Run workflow，约 10 分钟后列表里会多出新的一条。

这个包没有签名，要用一个 Apple 账号签一次，手机才收，免费账号就行。签名工具要输入账号和密码，最好另外用邮箱注册一个账号专门用来签名，不要用平时的，也不要用付费开发者账号。新账号先在一台 iPhone 上登录一次，再到 [developer.apple.com](https://developer.apple.com/account) 登录一次并同意协议。

用 [iloader](https://iloader.app)（免费、开源，界面有中文，Windows 和 Mac 都能用）：

1. 只从 iloader.app 下载，然后安装。用 Windows 的话，先装 [iTunes](https://apple.co/ms) 并打开一次；iloader 的安装程序没有签名，Windows 提示「已保护你的电脑」时，点「更多信息 → 仍要运行」。
2. 用线连上手机，解锁，在手机上点「信任」并输入锁屏密码。
3. 打开 iloader，在左边「账户」里填 Apple 账号和密码，点「登录」。手机弹出登录提醒时点「允许」，把六位验证码填进 iloader，点「提交」。手机上没有登录这个账号的话，验证码用短信发来。
4. 在「设备」里选自己的手机，点「导入 IPA」，选刚才的 `.ipa`，等它签名并装好。
5. 在手机上打开「设置 → 隐私与安全性 → 开发者模式」（在最下面，装过一次才会出现）。手机会重启，重启后再确认一次并输入锁屏密码。
6. 手机连着网，在「设置 → 通用 → VPN 与设备管理」里点自己的账号，再点「信任」。然后点桌面上的「Cuven 汉堡」。

每台手机都要接到电脑上做一遍。7 天后打不开了，用同一个账号再装一次就行。免费账号在一台手机上最多同时装 3 个这样的 App。

| 看到 | 怎么办 |
|---|---|
| 密码明明对，却说账号信息不对（`-20970`），或者 environment mismatch（`-29004`） | 不是你的错。2026 年 12 月 25 日前后起，苹果在拒绝一部分签名工具登录（[别人的报告](https://github.com/altstoreio/AltStore/issues/1922)）。iloader 要用 2.4.8 或更新的版本。不要反复试，账号可能被锁；换下面的工具，或者用 Xcode |
| 503，或者一直连不上 | 关掉电脑上的 VPN 或代理再试；还不行，在 iloader 的「设置」里换一个 Anisette 服务器 |
| `0xe8008024`，The provisioning profile is banned | 苹果不让这个免费账号再签名，和游戏、手机无关。换一个 Apple 账号 |
| 「尚未验证」 | 手机连上网，点「验证 App」 |

别的工具也行，装好后同样做第 5、6 步。下面这两个的最新版都做在 12 月 25 日以前，现在能不能登录没有核实过：

- [爱思助手](https://www.i4.cn)（中文）：工具箱 → IPA 签名，[图文步骤](https://lzw.me/a/ios-i4-ipa-appleid-sign.html)。
- [Sideloadly](https://sideloadly.io)（英文）：Windows 上要先卸载微软商店版的 iTunes 和 iCloud，再装它网页上的 Web iTunes 和 Web iCloud。

### 用 Xcode 安装

要 Apple 芯片（M1 或更新）的 Mac，系统 macOS 26.6 以上。Intel 芯片的 Mac 装不了 Xcode 27，用上面的办法。Xcode 的界面是英文。

1. 在 Mac 的 App Store 里安装 Xcode（免费，约 3 GB）。第一次打开时勾上 iOS，再下载约 9 GB；没有问的话，到 Xcode → Settings → Components 点 iOS 旁边的 Get。
2. 在 Xcode → Settings → Apple Accounts 里登录自己的 Apple 账号，免费账号就行。
3. 在仓库页面点 Code → Download ZIP，解压后打开 `CuvenHamburger.xcodeproj`。
4. 用线连上手机，解锁。Mac 问要不要连接 USB 配件时点「允许」，手机问要不要信任此电脑时点「信任」并输入锁屏密码。再打开 Xcode → Open Developer Tool → Device Hub，在左边选中自己的手机，有 Pair 按钮就点它。
5. 在手机上打开「设置 → 隐私与安全性 → 开发者模式」（在最下面）。手机会重启，重启后再确认一次并输入锁屏密码。看不到这个开关，是上一步还没有配对好（[苹果的说明](https://developer.apple.com/cn/documentation/xcode/enabling-developer-mode-on-a-device)）。
6. 回到 Xcode，在左侧选中最上面的项目 → TARGETS 里的 CuvenHamburger → Signing & Capabilities → **先点上面那排 All / Debug / Release / MyPhone 里的 MyPhone**，再在 Team 里选自己（免费账号后面带着 (Personal Team)）。下面的 Bundle Identifier 这时应该是 `com.cuven.hamburger.dev`；是 `com.cuven.hamburger` 就点错了格子。如果那里只有一个 Set Up Signing 按钮，就点它，Team 选自己，Bundle Identifier 填 `com.cuven.hamburger.dev`。
   用免费账号时不要在 All 或 Release 里选：上架要用的包名 `com.cuven.hamburger` 会登记到免费账号名下，以后付费账号可能登记不了。选完点一下 Release 看一眼，Team 应该还是 None，不是就改回来（免费账号的登记 7 天后过期）。
7. 窗口顶部中间有一格，左边写着 CuvenHamburger（写着别的就点它改过来），右边是设备名：点设备名，选自己的手机。选好以前，Signing 那里说没有设备（no devices）的红字不用管；选好以后那里出现 Register 按钮，就点一下。
8. 手机保持解锁，按 ▶︎。第一次要编译几分钟。Mac 弹窗说 codesign 要用钥匙串时，输入这台 Mac 的登录密码，点「始终允许」。
9. 第一次打开时，手机会说开发者不受信任，Xcode 也可能报 App 打不开，这是正常的。手机连着网，在「设置 → 通用 → VPN 与设备管理」里点自己的账号，再点「信任」。然后点桌面上的「Cuven 汉堡」。

朋友的手机从第 4 步再做一遍，免费账号最多登记 3 台设备。7 天后打不开了，连上手机再按一次 ▶︎；手机升级过系统的话，先照第 4 步再配对一次。

| 看到 | 怎么办 |
|---|---|
| 红字 `Failed Registering Bundle Identifier`，或者 Set Up Signing 的框里 Set Up 按不了 | 包名已经被别人用了。还是在 MyPhone 这一格，在 `com.cuven.hamburger.dev` 后面加上自己名字的拼音和几个数字，例如 `com.cuven.hamburger.dev.zhangsan88`，按回车，以后一直用这一个。只能用英文字母、数字、点和短横 |
| The provisioning profile is banned，或者「尚未验证」 | 和上面「用 IPA 安装」的表一样 |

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
