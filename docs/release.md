# 上架前后要做的事

游戏本身可以直接装到自己的手机上（见 [README](../README.md)），不需要上架。要让朋友从 TestFlight 或 App Store 下载，按下面做。
引用的苹果规定都附了链接，最近一次核对是 2026 年 12 月 28 日。

## 只有你能做的

1. 加入 Apple Developer Program，每年 99 美元（[说明](https://developer.apple.com/help/account/membership/program-enrollment/)）。中国大陆的个人账号需要实名核验；个人账号的法定姓名会作为卖家公开显示。
2. 决定三个名字：App Store 里的名字（可以改）、网址（已写进 App，换掉就要重新发版）、包名 `com.cuven.hamburger`（第一次上传以后不能再改）。
3. 告诉项目你的 Team ID（十位字母数字，不是秘密）：填进 `Server/wrangler.jsonc` 的 `TEAM_ID` 并重新发布服务器。填好以后，微信以外的地方点房间链接会直接打开游戏；没填之前，链接会先打开一个带「打开游戏」按钮的网页。
4. 一个可以公开的联系邮箱、卖家姓名和隐私政策生效日期：填进同一个文件的 `CONTACT`、`SELLER`、`PRIVACY_DATE`。
5. 在 App Store Connect 里提交审核，审核期间不要动服务器。

## 发给朋友试玩（不用上架）

- 自己的 Mac 直接装：免费账号最多 3 台设备，7 天有效。用的是 `MyPhone` 配置，包名 `com.cuven.hamburger.dev`，和上架版互不影响。步骤见 [README](../README.md)，免费账号不要在 All 或 Release 里选 Team。
- TestFlight 内部测试：不用审核；把朋友加进自己的 App Store Connect 团队即可，个人账号最多再加 50 位（[说明](https://developer.apple.com/help/app-store-connect/manage-your-team/overview-of-accounts-and-roles/)）。
- TestFlight 外部测试：最多 10,000 人，第一个版本要过一次简单审核，每个版本 90 天有效（[说明](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview/)）。

## 没有 Mac，也能送上 TestFlight

编译、签名、上传都在 GitHub 的编译机上完成。需要付费的开发者账号，只准备一次：

1. App Store Connect → 我的 App → 新建 App：平台 iOS，名称 Cuven Hamburger，包名 `com.cuven.hamburger`（列表里没有时，先在开发者网站的 Identifiers 里登记，并勾上 Associated Domains）。
2. App Store Connect → 用户和访问 → 集成 → App Store Connect API → 团队密钥，生成一把密钥，角色选 Admin（权限低的密钥不能在编译机上签发布证书，[论坛里的记录](https://developer.apple.com/forums/thread/698117)）。`.p8` 文件只能下载一次。
3. GitHub 仓库 → Settings → Secrets and variables → Actions → New repository secret，填四项。这四项只填在这里，不要发给任何人，也不要写进代码：

   | 名字 | 内容 |
   |---|---|
   | `APPLE_TEAM_ID` | 十位的 Team ID |
   | `ASC_KEY_ID` | 密钥列表里那把密钥的 ID |
   | `ASC_ISSUER_ID` | 密钥列表上方的 Issuer ID |
   | `ASC_KEY_P8` | `.p8` 文件的全部文字 |

4. 把 `Server/wrangler.jsonc` 的 `TEAM_ID` 改成同一个 Team ID 并重新发布服务器（不一致时，签名那一步会停下来提醒）。
5. 仓库 → Actions → IPA → Run workflow。跑完后几分钟到半小时，版本会出现在 App Store Connect 的 TestFlight 页面。

有 Mac 的话也可以在 Xcode 里做：Signing & Capabilities 的 All 里选付费团队 → Product → Archive → Distribute App。

签名和上传这一步要用你的账号才能真正跑通，目前只验证过不签名的打包。

## App Store Connect 里的答案

**年龄分级：13+。** 笑点是大浪吃汉堡打嗝、汉堡糊脸、靴子砸头，按苹果的定义属于「频繁的卡通暴力」和「频繁的粗俗幽默」，如实填写就是 13+（[定义](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/)）。

| 问题 | 填 |
|---|---|
| Cartoon or Fantasy Violence | Frequent |
| Profanity or Crude Humor | Frequent |
| Contests | Frequent（同一晚的比分、连胜） |
| 其他内容问题（恐怖、赌博、酒精、医疗……） | None |
| 聊天、用户内容、社交、不受限的网页 | No |
| 广告、开箱、赌博 | No |

不要选「Kids」类别，也不要在介绍里写「给孩子」。

**隐私。** 收集一项：Diagnostics → Other Diagnostic Data，用途 App Functionality，与用户关联，不用于追踪。原因是托管方 Cloudflare 的访问记录里可能有 IP 地址，最多保留 31 天。其他都不收集。隐私政策网址 `https://burger.cuven.us/privacy`，支持网址 `https://burger.cuven.us/support`。

**其他。** 免费；没有内购；不需要登录；加密只用系统自带的（`ITSAppUsesNonExemptEncryption` 已写成 false）；类别 Games → Action / Casual。

**地区。** 中国大陆区上架游戏需要版号，越南也要许可（[苹果的说明](https://developer.apple.com/help/app-store-connect/reference/app-information/app-and-compliance-information/)），第一版都不要勾选。其他地区只勾有玩家的那些，并关掉「自动加入新地区」。美国的得克萨斯州和加利福尼亚州、巴西等地要求 App 向系统询问年龄段，勾选这些地区之前先看[苹果的说明](https://developer.apple.com/support/age-assurance/)，游戏里目前没有这一步。

## 给审核员的说明（英文，直接粘贴）

```text
WHAT IT IS
Cuven Hamburger is a free cooking battle for two friends, for iPhone and iPad. Two burger shops stand on opposite piers. For 3 minutes both players grill, stack and serve the same orders. Every burger pushes the tide toward the other shop; pushing it all the way wins at once. Good burgers earn pranks (a gull steals a patty, ink covers part of the screen, a wave sweeps the grill, a live fish slaps the screen), and the other player can counter each of them. No account, no sign-in, no ads, no in-app purchases.

TEST IT ALONE WITH ONE DEVICE
1. Title screen, tap "Practice" and pick a rival: a complete match against the computer with every rule, every prank and the result screen. It works without internet.
2. Title screen, tap "Play a friend": a six-digit code appears. Tap "Play the computer" on that screen to try a match while the room waits.

TEST A MATCH BETWEEN TWO DEVICES
1. Device A: tap "Play a friend". The arrows beside the portrait choose another chef.
2. Device B: tap "Join a room" and type the six digits shown on device A. "Send to a friend" on device A shares a link to the same room.
3. Device A: tap "Ready" (whoever joins is ready at once). The match starts after a short countdown.
A room can only be reached with its code. There is no matchmaking and no list of players.

WHAT PLAYERS CAN SEND EACH OTHER
Their moves in the game, a few fixed drawn gestures of their chef (tongue out, laugh, show off, a poke), up to three lucky ducks that make the match easier for the weaker player, and the three toppings of a paper burger that the winner puts on the loser's head. No text, no names, no voice, no photos, no links. There is no user-generated content.

AGE RATING
The slapstick is harmless and frequent: a big wave burps when it has been fed, water and burgers splash the chefs, a gull steals food. We declare frequent cartoon violence and frequent crude humor (burps only, no words). Matches are friendly rounds: no rankings, no leaderboards, no rewards, no prizes.

EXTERNAL SERVICES
One server written by us, running on Cloudflare Workers (HTTPS and secure WebSocket at burger.cuven.us). It creates the room code, keeps the clock and passes the moves between the two devices. No analytics, no advertising, no AI service, no third-party code in the app. The app asks for no permissions.

PRIVACY
We declare one item, diagnostics: our hosting provider keeps a log of requests, which can contain IP addresses, for up to 31 days. Rooms and moves are deleted at the latest 15 minutes after both players have left. Privacy policy: Settings, "Privacy policy", and https://burger.cuven.us/privacy
```

交给审核员之前，把说明里引号中的按钮名和游戏里的英文再对一遍，并附一段两台设备同框、从开房打到结算的视频。
