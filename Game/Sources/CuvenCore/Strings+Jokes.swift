/// The jokes of the game. Each one is told in both languages on its own terms, short enough to be read in half a second.
/// They tease the cook on the screen, never the person who holds the phone.
public extension Say {
    /// The last laugh of a prank, spoken by the animal that does it.
    enum Joke {
        /// The gull has eaten my patty and puts a fish bone on the counter like a coin.
        public static let change = Phrase("不用找了！", "Keep the change!")
        /// On the phone of the one who sent him: he throws the bone over.
        public static let cut = Phrase("你那份！", "Your cut!")
        /// He has dined on the chimney and wipes his beak.
        public static let compliments = Phrase("谢谢款待！", "Thanks for dinner!")
        /// Swatted, he has been standing on the hot griddle for a while.
        public static let hot = Phrase("烫烫烫！", "Hot, hot, hot!")
        /// He drops the boot on the head of the one who sent him.
        public static let returned = Phrase("退货！", "Return to sender!")
        /// The octopus dots two eyes on the biggest blot.
        public static let finishing = Phrase("画龙点睛！", "Eye see you!")
        /// He signs the picture.
        public static let masterpiece = Phrase("大作完成。", "Voilà!")
        /// He aims at the one who sent him, who points across the water.
        public static let notMe = Phrase("不是我，是对面！", "Not me! Over there!")
        /// The cook has wiped himself clean, only two black rings are left.
        public static let panda = Phrase("国宝！", "Bamboo, please!")
        /// The octopus after a wet cloth has hit him.
        public static let faded = Phrase("我掉色了！", "I’ve faded!")
        /// The roller opens its arms.
        public static let hug = Phrase("抱抱！", "Hug!")
        /// The gull in a shower cap lies where the water was.
        public static let mind = Phrase("敲门了吗？", "Do you mind?")
        /// A crab walks out sideways.
        public static let passing = Phrase("借过，借过。", "Just passing through.")
        /// The roller shakes the hand that held the pot.
        public static let grip = Phrase("手真稳。", "Good grip.")
        /// The roller comes home with a plaster on its forehead.
        public static let mean = Phrase("有人欺负我！", "So mean!")
        /// The fish turns round once more, for one tiny slap.
        public static let more = Phrase("还有一下。", "Oh, and this!")
        public static let kiss = Phrase("啵！", "Mwah!")
        /// The fish has tucked himself in under the bun.
        public static let fresh = Phrase("今日鲜货", "Catch of the day")
        /// The throw that ends a long rally, and the fish that has had enough.
        public static let smash = Phrase("扣杀！", "Slam!"), quit = Phrase("不玩了！", "I quit!")
        /// A burger pulls the shop back from the brink, a prank is fended off at the last moment, and the one who almost had him. Drawn words: `word_phew`, `word_closeone_en`, `word_close`.
        public static let phew = Phrase("好险！", "Phew!"), closeOne = Phrase("好险！", "Close one!"), soClose = Phrase("差一点！", "So close!")
        /// The goldfish looks over my rope, likes the place, moves in, and has to leave again.
        public static let nice = Phrase("房子不错。", "Nice place."), moves = Phrase("我搬进来了！", "I’m moving in!"), leaves = Phrase("退房！", "Checking out!")
        /// A finger that came too early.
        public static let early = Phrase("还早呢。", "Too early.")
        /// A layer hangs on the hook and will drop by itself behind the beef: that is clever.
        public static let waits = Phrase("聪明！", "Clever!")
    }
    /// The end of a match.
    enum Curtain {
        public static let hats = Phrase("脱帽致敬！", "Hats off!"), open = Phrase("照常营业", "Open as usual"), pardon = Phrase("不好意思。", "Pardon me."), refill = Phrase("免费续杯！", "Free refills!")
        /// The wave has mistaken the cook with the toppings on his head for a burger.
        public static let underdone = Phrase("呸！不熟！", "Bleh! Underdone!")
        /// My own cook comes up behind the glass and looks at me.
        public static let excuse: [String: Phrase] = [
            "cuven": Phrase("这锅我不背！", "Blame the pan!"), "keel": Phrase("我全程闭着眼。", "I couldn’t watch."),
            "granny": Phrase("我给浪翻个面！", "I’ll flip that wave!"), "cook": Phrase("这算工伤吗？", "Do I get a day off?"),
        ]
    }
    /// What the loser says on the result: one after the other, the first by the number of the match, the next with every tap on him. The bar is the breath before the punch line.
    enum Loser {
        public static let shake = Phrase("甩干！", "Shake it off!")
        public static let lines: [String: [Phrase]] = [
            "cuven": [Phrase("我脚滑，|四只都滑。", "I slipped.|On all four paws."), Phrase("最好的那个，|我自己吃了。", "I ate the best one|myself."), Phrase("这不叫输，|这叫狗刨。", "Not losing.|Dog-paddling.")],
            "keel": [Phrase("我故意的。", "I meant to do that."), Phrase("裁判呢？|哦，是我。", "Where’s the referee?|Oh. Me."), Phrase("不是我输，|是重力赢了。", "I didn’t lose.|Gravity won.")],
            "granny": [Phrase("输？|我是来游泳的。", "Lost?|I came for the swim."), Phrase("总得让让年轻人。", "I let the young ones win."), Phrase("扶我起来，|再来！", "Help me up, dear.|Again!")],
            "cook": [Phrase("我升职了：|首席潜水员！", "I’ve been promoted:|chief diver!"), Phrase("菜谱湿了，|看不清！", "My recipe got wet!"), Phrase("金鱼是新同事。", "The goldfish is new here.")],
        ]
        /// The button of the one who has just lost moves the goalposts, as friends do. `mine` and `his` = matches won this evening, after this one.
        public static func again(mine: Int, his: Int) -> Phrase {
            if mine > his { return [Phrase("那局让你的！", "I let you win!"), Phrase("手滑了！再来！", "My hand slipped!"), Phrase("都怪海鸥！", "Blame the gull!")][(mine + his) % 3] }
            if mine == his { return Phrase("决胜局！", "The decider!") }
            if his <= 4 { return [Phrase("三局两胜！", "Best of three!"), Phrase("五局三胜！", "Best of five!"), Phrase("七局四胜！", "Best of seven!"), Phrase("九局五胜！", "Best of nine!")][max(0, his - 1)] }
            return [Phrase("不算，重来！", "Doesn’t count!"), Phrase("刚才是热身！", "Just a warm-up!"), Phrase("百局定输赢！", "Best of 100!")][(his - 5) % 3]
        }
        /// For VoiceOver. In the balloon the friend's cook says the bare words himself.
        public static func says(_ p: Phrase) -> Phrase { Phrase("朋友说：\(p.zh)", "Your friend says: \(p.en)") }
    }
    /// The line under the headline of the result. Several for each case, in turn by the number of the match.
    enum Story {
        public static let flooded = [Phrase("朋友的店改成水族馆了", "Your friend runs an aquarium now"), Phrase("朋友改卖海鲜了", "Your friend sells seafood now")]
        public static let sunk = [Phrase("好消息：地不用拖了", "Good news: the floor is clean"), Phrase("今日特价：海水", "Today’s special: seawater")]
        public static let ahead = [Phrase("时间到，浪还是最爱你家", "Time’s up. The wave likes yours best"), Phrase("浪吃撑了，在朋友家睡着了", "The wave is stuffed and naps next door"),
                                   Phrase("收工！你家地板还是干的", "Time’s up. Your floor is still dry"), Phrase("朋友正在拧围裙", "Your friend is wringing out the apron")]
        public static let behind = [Phrase("时间到，水也到了", "Time’s up. So is the water"), Phrase("鞋里进水了，还有一条鱼", "Water in the shoes. And a fish"),
                                    Phrase("招牌还在，菜单漂走了", "The sign is still up. The menu floated off"), Phrase("浪把明天的位子也订了", "The wave has booked a table for tomorrow")]
        public static let close = [Phrase("就差一口！", "One bite short!"), Phrase("就差一片酸黄瓜！", "One pickle short!"), Phrase("再多一滴酱就赢了！", "One drop of sauce short!")]
        public static let draw = [Phrase("平手，海鸥赢了", "A draw. The gull wins")]
        public static let friendLeft = [Phrase("朋友举白旗了，其实是餐巾", "Your friend waved a white flag. It was a napkin")]
        public static let iLeft = [Phrase("你先收摊了，浪还没吃饱", "You closed early. The wave was still hungry")]
    }
}

extension Array {
    subscript(safe i: Int) -> Element? { indices.contains(i) ? self[i] : nil }
}
