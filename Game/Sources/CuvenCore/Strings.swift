/// One text in both languages.
public struct Phrase: Sendable, Hashable {
    public let zh: String, en: String
    /// The same text in the pieces in which a cook says it. A bar in the source is the breath before the punch line; `zh` and `en` do not show it.
    public let zhBeats: [String], enBeats: [String]
    public init(_ zh: String, _ en: String) {
        zhBeats = zh.split(separator: "|").map(String.init); enBeats = en.split(separator: "|").map(String.init)
        self.zh = zhBeats.joined(); self.en = enBeats.joined(separator: " ")
    }
    /// Fills in `{name}`.
    public func with(_ values: [String: String]) -> Phrase {
        func fill(_ s: String) -> String {
            var out = "", rest = Substring(s)
            while let a = rest.firstIndex(of: "{"), let b = rest[a...].firstIndex(of: "}") { out += rest[..<a]; let k = String(rest[rest.index(after: a) ..< b]); out += values[k] ?? "{\(k)}"; rest = rest[rest.index(after: b)...] }
            return out + rest
        }
        return Phrase(fill(zhBeats.joined(separator: "|")), fill(enBeats.joined(separator: "|")))
    }
}

/// Every text of the game. New ones that only one screen needs may live next to that screen.
public enum Say {
    /// top left in settings, handicap, practice
    public static let back = Phrase("返回", "Back")
    public enum Title {
        /// small sign under the logo
        public static let name = Phrase("码头对决", "Pier Showdown")
        /// big coral sign
        public static let host = Phrase("约朋友", "Play a friend")
        /// blue sign
        public static let join = Phrase("进房间", "Join a room")
        /// cream sign
        public static let practice = Phrase("练习", "Practice")
        /// bubble at the practice sign, only until the first match was played
        public static let new = Phrase("第一次来？先练一局", "New here? Start with practice")
        /// ticket, only after the first match with a friend
        public static let last = Phrase("上次的房间", "Last room")
        /// second line on the same ticket
        public static let meet = Phrase("两人都点这里，直接碰头", "Both tap here to meet again")
    }
    public enum Room {
        /// ticket
        public static let code = Phrase("房间号", "Room code")
        /// big coral button, opens the share sheet
        public static let share = Phrase("发给朋友", "Send to a friend")
        /// on the stub of the ticket; the whole ticket copies the message
        public static let copy = Phrase("复制", "Copy")
        /// replaces room.how for 3 s
        public static let copied = Phrase("复制好了，去粘贴给朋友", "Copied. Paste it to your friend")
        /// under the ticket
        public static let how = Phrase("朋友点链接就进来，或输这六个数字", "Your friend taps the link or types these six digits")
        /// on the empty side
        public static let wait = Phrase("等朋友来", "Waiting for your friend")
        /// cream button; the match ends by itself when the friend arrives
        public static let warmup = Phrase("先和电脑打一局", "Play the computer")
        /// burst, 1.5 s; over a match with the computer too, then straight to the room
        public static let here = Phrase("朋友来了！", "Your friend is here!")
        /// name plate
        public static let me = Phrase("我", "Me")
        /// name plate
        public static let friend = Phrase("朋友", "Friend")
        /// big coral button; also the stamp
        public static let ready = Phrase("准备好了", "Ready")
        /// same button after tapping it
        public static let unready = Phrase("换厨师", "Change chef")
        /// status under the friend
        public static let friendChoosing = Phrase("朋友还在挑厨师", "Your friend is still choosing")
        /// status
        public static let friendLesson = Phrase("朋友在学做汉堡，马上来", "Your friend is having a quick lesson")
        /// status while the friend's app is in the background
        public static let friendAway = Phrase("朋友走开了", "Your friend stepped out")
        /// top left, no question asked
        public static let leave = Phrase("离开", "Leave")
        /// message
        public static let friendLeft = Phrase("朋友走了。房间还开着，可以再发一次。", "Your friend left. The room is still open, so you can send the link again.")
    }
    public enum Offer {
        /// card
        public static let ask = Phrase("第一次来？学 40 秒再打，朋友会等你。", "First time? Take a 40-second lesson. Your friend will wait.")
        /// coral button
        public static let yes = Phrase("学一下", "Teach me")
        /// cream button
        public static let no = Phrase("直接开打", "Just play")
    }
    public enum Join {
        /// heading
        public static let title = Phrase("输入房间号", "Enter the room code")
        /// under the digits
        public static let busy = Phrase("正在找房间", "Looking for the room")
        /// under the digits; also for a room that has closed in the meantime
        public static let wrong = Phrase("没有这个房间。对一下数字，或者请朋友再发一次。", "No such room. Check the digits or ask your friend to send them again.")
        /// message
        public static let full = Phrase("这间房已经有两个人了。", "This room already has two players.")
        /// keypad grey, counts down
        public static let many = Phrase("试得太多了，{n} 秒后再来。", "Too many tries. Back in {n} seconds.")
        /// button at join.full
        public static let own = Phrase("我来约朋友", "Start my own")
        /// question if a link is opened during a match
        public static let leaveMatch = Phrase("现在走就算认输。", "Leaving now counts as giving up.")
        /// coral button there
        public static let stay = Phrase("接着打", "Keep playing")
        /// cream button there
        public static let go = Phrase("去朋友那儿", "Go to my friend")
    }
    public enum Match {
        /// after 3 2 1
        public static let go = Phrase("开火！", "Fire up!")
        /// at the patty
        public static let notyet = Phrase("还没好", "Not yet")
        /// at the warm tray
        public static let noroom = Phrase("放不下了", "No room")
        /// at the hook while a load waits for the beef
        public static let beef = Phrase("先放肉！", "Patty first!")
        /// at the missing row
        public static let missing = Phrase("还没齐", "Not done yet!")
        /// under the bell, 2 s
        public static let again = Phrase("再摇一次就这样出餐", "Ring again to serve anyway")
        /// the words for the four grades, best first
        public static let superb = Phrase("神了！", "Superb!")
        public static let good = Phrase("不错！", "Good!")
        public static let fair = Phrase("能吃", "Edible")
        public static let oops = Phrase("翻车了", "Oops")
        /// burst
        public static let gull = Phrase("赶走它！", "Shoo!")
        /// burst
        public static let ink = Phrase("擦掉！", "Wipe it!")
        /// burst
        public static let wave = Phrase("抓稳！", "Hold on!")
        /// burst, only if the rules keep a fish or puffer fish
        public static let fish = Phrase("送回去！", "Send it back!")
        /// four superb burgers in a row and more have a word each; the first one is `superb`
        public static let amazing = Phrase("绝了！", "Amazing!"), watering = Phrase("香哭了！", "Mouth-watering!"), legendary = Phrase("鲜掉眉毛！", "Eye-popping!")
        /// two pranks have met over the water
        public static let crash = Phrase("撞上了！", "Mid-air crash!")
        /// a shop is under water; the final bell
        public static let washed = Phrase("淹了！", "Washed out!"), time = Phrase("时间到！", "Time!")
        /// wave countered
        public static let steady = Phrase("稳！", "Steady!")
        /// banner 1.5 s
        public static let golden = Phrase("金单！先出先赚", "Golden order! First one wins it")
        /// banner 1.5 s
        public static let hightide = Phrase("涨大潮！最后 30 秒", "High tide! Last 30 seconds")
        /// after the final bell, at most 5 s, only if a burger of an offline player is still missing
        public static let settle = Phrase("最后一单还在路上", "The last burger is on its way")
        /// at the friend's portrait from 400 ms round trip
        public static let slow = Phrase("网络有点慢", "Slow connection")
    }
    public enum Menu {
        /// panel, the match does not pause
        public static let on = Phrase("比赛还在继续", "The match is still running")
        /// coral button
        public static let play = Phrase("接着打", "Keep playing")
        /// cream button
        public static let quit = Phrase("认输", "Give up")
        /// second question
        public static let sure = Phrase("真的认输？", "Really give up?")
        /// coral button there
        public static let back = Phrase("再拼一下", "No, fight on")
    }
    public enum Lesson {
        /// step 1
        public static let smash = Phrase("点一下铁板，压一块肉", "Tap the griddle to smash a patty")
        /// step 2
        public static let flip = Phrase("旗子爬到星星，点一下翻面", "Flag at the star? Tap to flip")
        /// step 3
        public static let lift = Phrase("再到星星，点一下起锅", "At the star again, tap to take it off")
        /// step 4
        public static let hold = Phrase("按住芝士，吊车会送过去", "Press and hold the cheese!")
        /// step 5, same touch
        public static let drop = Phrase("晃到正中间就松手", "Let go when it’s in the middle")
        /// step 6
        public static let sauce = Phrase("招牌酱：按住爪印瓶，挤满为止", "House sauce: hold the paw bottle until it stops")
        /// step 7
        public static let bell = Phrase("摇铃出餐！", "Ring the bell to serve!")
        /// step 8
        public static let gull = Phrase("海鸥来偷肉，点一下赶走！", "A thief! Tap to shoo him away!")
        /// step 9, no touch needed
        public static let tide = Phrase("大浪吃香了，就去淹对面！淹了就赢！", "A well-fed wave floods their shop. That’s how you win!")
        /// step 10
        public static let prank = Phrase("做得好就攒恶作剧。点它，送过去！", "Good burgers earn a prank. Tap to send it!")
        /// step 11
        public static let real = Phrase("学会了！来真的，三分钟", "You got it! Now for real: three minutes")
        /// only after the first mistake
        public static let undo = Phrase("放错了？点一下汉堡，拿掉最上面那层", "Wrong layer? Tap the burger to take it off")
        /// only at the first wave
        public static let brace = Phrase("大浪来了，按住屏幕别松手！", "Big wave! Press anywhere and hold on!")
        /// only at the first ink
        public static let ink = Phrase("看不见了？用力擦！", "Can’t see? Rub it off!")
        /// after three wrong touches in one step
        public static let bright = Phrase("往亮的地方点！", "Tap where it’s bright!")
        /// only after the first crash of two pranks
        public static let shield = Phrase("恶作剧还能当盾牌：迎面扔过去！", "Pranks are shields, too: throw yours at theirs!")
        /// top right, 72 x 44 pt
        public static let skip = Phrase("跳过", "Skip")
    }
    public enum Net {
        /// sign on the closed shutter of the shop over there, with the seconds left
        public static let friendLost = Phrase("朋友掉线了", "Friend offline")
        /// same sign
        public static let friendAway = Phrase("朋友走开了", "Friend stepped out")
        /// same sign on the phone that is offline
        public static let meLost = Phrase("掉线了，接着做！", "Offline! Keep going!")
        /// at the bell, once, at the first burger served offline
        public static let queued = Phrase("先放着，连上就送", "Goes out when we are back online")
        /// burst when either of the two is back, 1 s
        public static let back = Phrase("回来了！", "Back again!")
        /// after 20 s
        public static let friendGone = Phrase("朋友没能回来，这局不算。", "Your friend couldn’t get back. This match doesn’t count.")
        /// after 20 s
        public static let meGone = Phrase("你离开太久了，这局不算。", "You were away too long. This match doesn’t count.")
        /// button at both
        public static let toRoom = Phrase("回房间", "Back to the room")
        /// result screen
        public static let friendGaveUp = Phrase("朋友认输了，你赢了！", "Your friend gave up. You win!")
        /// card
        public static let none = Phrase("看看 Wi-Fi 或流量开了没有。", "Check Wi-Fi or mobile data.")
        /// second line on the same card, iPhones sold in mainland China
        public static let perm = Phrase("别的 App 能上网？去「设置」打开本游戏的「无线数据」。", "Other apps are online? Allow wireless data for this game in Settings.")
        /// cream button
        public static let settings = Phrase("去设置", "Settings")
        /// coral button
        public static let retry = Phrase("再试一次", "Try again")
        /// cream button
        public static let offline = Phrase("先练一局", "Offline practice")
        /// card: the same room was entered with another device
        public static let elsewhere = Phrase("你在另一台设备上进了这个房间。", "You have joined this room on another device.")
        /// card
        public static let server = Phrase("码头停电了，我们正在修。过一会儿再来。", "The pier has lost power. We’re on it. Try again in a little while.")
    }
    public enum Version {
        /// card
        public static let mine = Phrase("你的游戏要先更新，才能进房间。", "Update your game to join this room.")
        /// coral button, opens the App Store
        public static let update = Phrase("去更新", "Update")
        /// card in the room
        public static let friend = Phrase("朋友的游戏要先更新，房间给你们留着。", "Your friend has to update first. We keep the room for you.")
    }
    /// Only in the piece of the game that runs on a web page.
    public enum Trial {
        /// message at "Play a friend" and "Join a room"
        public static let friends = Phrase("试玩版里约不了朋友。", "No friends in this demo.")
        /// small, below it
        public static let app = Phrase("和朋友对战，要在手机上装好 App。先拿电脑练练手吧！", "To play a friend you need the app on a phone. Warm up on the computer first!")
        /// coral button
        public static let computer = Phrase("和电脑打一局", "Play the computer")
        /// cream button
        public static let later = Phrase("先不了", "Not now")
    }
    public enum Window {
        /// safe area narrower than 584 pt or window lower than 375 pt
        public static let small = Phrase("窗口太小了，拉大一点再玩。", "This window is too small. Make it bigger to play.")
    }
    public enum Result {
        /// banner
        public static let win = Phrase("你赢了！", "You win!")
        /// banner
        public static let lose = Phrase("被淹了！", "Washed out!")
        /// banner if lost on time with less than 10 % of the tide
        public static let close = Phrase("差一点！", "So close!")
        /// banner
        public static let draw = Phrase("平手！", "It’s a draw!")
        /// row 1
        public static let served = Phrase("出餐", "Served")
        /// row 2
        public static let best = Phrase("最佳汉堡", "Best burger")
        /// row 3
        public static let pranks = Phrase("恶作剧", "Pranks")
        /// under the table
        public static let tally = Phrase("这间房：我 {a}，朋友 {b}", "This room: me {a}, friend {b}")
        /// coral button = same as Ready
        public static let again = Phrase("再来一局", "Rematch")
        /// on the same button after tapping it
        public static let waiting = Phrase("等朋友点头", "Waiting for your friend")
        /// bubble at the button
        public static let friendWants = Phrase("朋友想再来一局！", "Your friend wants a rematch!")
        /// cream button, back to the room
        public static let chef = Phrase("换厨师", "Change chef")
        /// replaces the rematch button
        public static let friendLeft = Phrase("朋友先走了。下次两人都点「上次的房间」就能碰头。", "Your friend has left. Next time, both tap “Last room” to meet.")
        /// button
        public static let home = Phrase("回首页", "Main menu")
    }
    public enum Settings {
        /// heading
        public static let title = Phrase("设置", "Settings")
        /// switch
        public static let music = Phrase("音乐", "Music")
        /// switch
        public static let sound = Phrase("音效", "Sound effects")
        /// switch, hidden on iPad
        public static let haptic = Phrase("震动", "Vibration")
        /// switch: mirrors the kitchen
        public static let left = Phrase("左手模式", "Left-handed")
        /// switch
        public static let tap = Phrase("点一下抓，再点放", "Tap to grab, tap to drop")
        /// switch, starts with the system setting
        public static let calm = Phrase("少晃动", "Less motion")
        /// opens the web page
        public static let privacy = Phrase("隐私政策", "Privacy policy")
        /// opens the web page
        public static let contact = Phrase("联系我们", "Contact us")
        /// text in the app
        public static let fonts = Phrase("字体", "Fonts")
    }
    public enum Practice {
        /// heading
        public static let title = Phrase("选个对手", "Pick a rival")
        /// sign
        public static let easy = Phrase("新手", "Beginner")
        /// sign
        public static let normal = Phrase("熟手", "Regular")
        /// sign
        public static let hard = Phrase("高手", "Expert")
        /// cream button
        public static let lesson = Phrase("再学一遍", "Lesson again")
    }
    public enum Crate {
        /// label
        public static let lettuce = Phrase("生菜", "Lettuce")
        /// label
        public static let tomato = Phrase("番茄", "Tomato")
        /// label
        public static let onion = Phrase("洋葱", "Onion")
        /// label
        public static let cheddar = Phrase("芝士", "Cheese")
        /// label
        public static let pickles = Phrase("酸黄瓜", "Pickles")
        /// label
        public static let egg = Phrase("煎蛋", "Egg")
        /// label
        public static let ketchup = Phrase("番茄酱", "Ketchup")
        /// label
        public static let house = Phrase("招牌酱", "House")
        /// label
        public static let mustard = Phrase("黄芥末", "Mustard")
    }
    public enum Share {
        /// share sheet and copy; the link stands alone on the last line
        public static let text = Phrase("码头对决，敢来吗？房间号 {code}\n点链接直接进房间。打不开的话，在游戏里点「进房间」输这六个数字。\n{link}", "Burger duel on the pier. Are you in? Room code {code}\nThe link takes you straight in. If it does not open, tap “Join a room” in the game and type the six digits.\n{link}")
    }
}
