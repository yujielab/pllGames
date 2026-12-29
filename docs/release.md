# 上架前后要做的事

游戏本身可以直接装到自己的手机上（见 [README](../README.md#装到自己的手机上)），不需要上架。要让朋友从 TestFlight 或 App Store 下载，按下面做。
引用的苹果规定都附了链接，最近一次核对是 2026 年 12 月 29 日。

## 只有你能做的

1. 加入 Apple Developer Program，每年 99 美元（[说明](https://developer.apple.com/cn/help/account/membership/program-enrollment/)）。在中国大陆每年 688 元，用 iPhone 或 Mac 上的「Apple Developer」App 注册，要核验身份（[步骤](https://developer.apple.com/cn/help/account/membership/enrolling-in-the-app/)）。个人账号的法定姓名会作为卖家公开显示。
2. 决定三个名字：App Store 里的名字（可以改）、网址（已写进 App，换掉就要重新发版）、包名 `com.cuven.hamburger`（第一次上传以后不能再改）。
3. 告诉项目你的 Team ID（十位字母数字，不是秘密）。它在[开发者账户](https://developer.apple.com/account)的「会员资格详细信息」里。在 GitHub 上打开 `Server/wrangler.jsonc` → 右上角的铅笔 → 把 `TEAMID0000` 换成它，引号留着 → Commit changes。再重新发布一次服务器（见 README 的「服务器」，要用命令行，也可以让 Claude 做），微信以外的地方点房间链接就会直接打开游戏；在那之前，链接先打开网页，再点一次「进朋友的房间」。重新发布以前就装好游戏的手机，要过一周左右才会变，删掉重装就马上生效。
4. 一个可以公开的联系邮箱、卖家姓名和隐私政策生效日期：填进同一个文件的 `CONTACT`、`SELLER`、`PRIVACY_DATE`。
5. 在 App Store Connect 里提交审核，审核期间不要动服务器。

## 送上 TestFlight

TestFlight 是苹果的试玩工具：不用上架，不用接线，朋友也能装，每个版本能用 90 天。
编译、签名、上传都在 GitHub 的编译机上完成，有浏览器就够，不需要 Mac。要有付费的开发者账号。第 1 到 4 步只做一次。

1. **登记包名。** 打开 [Identifiers](https://developer.apple.com/account/resources/identifiers/list)（英文页面）→ 左上方的 + → App IDs → Continue → App → Continue。Description 填 `Cuven Hamburger`；Bundle ID 选 Explicit，填 `com.cuven.hamburger`；在下面的 Capabilities 里勾上 Associated Domains → Continue → Register。
   如果说这个包名不能用（is not available），多半是以前用免费账号从 Xcode 装过。免费账号的登记 7 天后过期，过几天再试；还不行就请 [Apple 开发者支持](https://developer.apple.com/contact/)处理。先不要换名字，项目和服务器里写的都是它。
2. **新建 App。** 打开 [App Store Connect](https://appstoreconnect.apple.com) →「App」→ 左上方的 + →「新建 App」。平台选 iOS；名称填 `Cuven Hamburger`（被占用就换一个，以后能改）；主要语言选简体中文；「套装 ID」就是包名，选刚登记的 `com.cuven.hamburger`；SKU 只有自己看得到，填 `cuven-hamburger`；用户访问权限选「完全访问权限」。不能新建时，先到「商务」里同意最新的协议。
3. **生成密钥。** App Store Connect →「用户和访问」→「集成」→ App Store Connect API。第一次要先点「请求访问权限」，同意并提交，等苹果批准。然后「团队密钥」→「生成 API 密钥」：名称随便写，「访问」选**「管理」**（英文叫 Admin）→ 生成 → 下载 `.p8` 文件，只能下载一次。不要选名字很像的「App 管理」，那种密钥不能在编译机上签名（[苹果的说明](https://developer.apple.com/cn/help/account/access/roles)）。生成以后不能改，选错了就撤销重来。
4. **填进 GitHub。** 仓库 → Settings → Secrets and variables → Actions → New repository secret：Name 照抄下面的名字，Secret 贴内容，点 Add secret，一共做四次。只填在这里，不要发给任何人，也不要写进代码。能修改这个仓库的人都能用到它们，所以也不要随便给别人写入权限。

   | 名字 | 内容 |
   |---|---|
   | `APPLE_TEAM_ID` | 十位的 Team ID，在[开发者账户](https://developer.apple.com/account)的「会员资格详细信息」里 |
   | `ASC_KEY_ID` | 密钥列表里那把密钥的 ID |
   | `ASC_ISSUER_ID` | 密钥列表上方的 Issuer ID |
   | `ASC_KEY_P8` | `.p8` 文件的全部文字：用记事本（Mac 用文本编辑）打开，全选复制，带 BEGIN 和 END 的两行也要 |

5. **开始。** 仓库 → Actions → 左边的 IPA → Run workflow → 再点绿色的 Run workflow，大约 15 分钟。跑完点开这一次，再点 `ipa`，看「Sign it and send it to TestFlight」这一行：绿勾是送到了；灰色是没有做，四项一项都没填；红叉就照提示改。以后每次要送新版本，都重新点 Run workflow，不要点 Re-run jobs：它用的是旧的版本号，苹果不收。
6. **把自己加进测试。** 苹果处理好以后会发邮件，一般几分钟到半小时。邮件里如果有 ITMS- 开头的编号，就是苹果收到了但不接受这一版，TestFlight 里也看不到它：照邮件里说的修好，再做一次第 5 步。没有问题的话，App Store Connect →「App」→ Cuven Hamburger →「TestFlight」→「内部测试」旁边的 + → 名称随便写，勾上「启用自动分发」→ 创建 →「邀请测试员」→ 勾上自己 → 添加。群组里没有出现版本，就点「添加构建版本」自己加一次。
7. **装到手机。** 在手机的 App Store 里装「TestFlight」，打开苹果发来的邀请邮件 → View in TestFlight → 接受 → 安装。手机上如果有用 IPA 或 Xcode 装的那一份，先删掉：两个图标一样，点房间链接会打开哪一个说不准。

签名和上传要有付费账号才能真正跑一次，目前只试过签名之前的部分。

### 让朋友也能装

- **外部测试最省事**：朋友点一个链接就能装，最多 10,000 人。先有上面的内部群组，再在「外部测试」旁边点 + 建一个群组，加上版本，填好反馈邮箱和联系方式，提交审核。第一个版本要过苹果的完整审核；通过后在这个群组里点「创建公共链接」，把链接发给朋友（[说明](https://developer.apple.com/cn/help/app-store-connect/test-a-beta-version/invite-external-testers/)）。
- **内部测试不用审核**，但朋友要先成为你的 App Store Connect 用户：「用户和访问」→ +，职能选「营销」，App 只选这一个，邀请 3 天内要接受（[说明](https://developer.apple.com/cn/help/app-store-connect/manage-your-team/add-and-edit-users/)）。然后照第 6 步勾上他。个人账号最多再加 50 位。

### 有 Mac 的话

也可以在 Xcode 里做，第 3 到 5 步都不用。先确认自己电脑上这一份 `Server/wrangler.jsonc` 里的 `TEAM_ID` 已经改成自己的，不然会停在一条写着 TEAM_ID 的红色错误上。然后用线连上自己的 iPhone（照 [README](../README.md#用-xcode-安装) 第 4、5 步配对好），在窗口顶部选中它 → Signing & Capabilities 里点 Release，Team 选付费团队，出现 Register 按钮就点一下 → Product → Archive → Distribute App → App Store Connect → Distribute。最后做第 6、7 步。

## App Store Connect 里的答案

**年龄分级：13+。** 笑点是大浪吃汉堡打嗝、汉堡糊脸、靴子砸头，按苹果的定义属于「频繁的卡通或幻想暴力」和「频繁的低俗笑话」，如实填写就是 13+（[定义](https://developer.apple.com/cn/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions/)）。

| 问题 | 填 |
|---|---|
| 卡通或幻想暴力（Cartoon or Fantasy Violence） | 频繁（Frequent） |
| 低俗笑话（Profanity or Crude Humor） | 频繁（Frequent） |
| 竞赛（Contests） | 频繁（Frequent），因为有同一晚的比分和连胜 |
| 其他内容问题（恐怖、赌博、酒精、医疗……） | 无（None） |
| 聊天、用户内容、社交、不受限的网页 | 否（No） |
| 广告、抽奖箱、赌博 | 否（No） |

不要选「Kids」类别，也不要在介绍里写「给孩子」。

**隐私。** 收集一项：诊断 → 其他诊断数据（Diagnostics → Other Diagnostic Data），用途「App 功能」，与用户关联，不用于追踪。原因是托管方 Cloudflare 的访问记录里可能有 IP 地址，最多保留 31 天。其他都不收集。隐私政策网址 `https://burger.cuven.us/privacy`，支持网址 `https://burger.cuven.us/support`。

**其他。** 免费；没有内购；不需要登录；加密只用系统自带的（`ITSAppUsesNonExemptEncryption` 已写成 false）；类别 Games → Action / Casual。第一次提交时会问你按欧盟《数字服务法》算不算「交易商」，要你自己判断；选「是」的话，地址、电话和邮箱会公开（[苹果的说明](https://developer.apple.com/cn/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/)）。

**地区。** 中国大陆区上架游戏需要版号，越南也要许可（[苹果的说明](https://developer.apple.com/cn/help/app-store-connect/reference/app-information/app-and-compliance-information/)），第一版都不要勾选。其他地区只勾有玩家的那些，并关掉「自动加入新地区」。美国的得克萨斯州和加利福尼亚州、巴西等地要求 App 向系统询问年龄段，勾选这些地区之前先看[苹果的说明](https://developer.apple.com/cn/support/age-assurance/)，游戏里目前没有这一步。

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
