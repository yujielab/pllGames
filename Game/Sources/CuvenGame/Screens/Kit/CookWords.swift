import CuvenCore

/// What the four cooks say about themselves on the roster: what they are, one sentence for the poster, and four remarks when they are chosen.
extension Chef {
    var role: Phrase {
        switch self {
        case .cuven: Phrase("大船犬", "Ship's dog")
        case .keel: Phrase("船猫", "Ship's cat")
        case .granny: Phrase("74 岁冲浪手", "Surfer, aged 74")
        case .cook: Phrase("见习厨师", "Trainee cook")
        }
    }
    var story: Phrase {
        switch self {
        case .cuven: Phrase("鼻子特别灵，\n脚底特别滑", "A nose for beef.\nNo feel for corners.")
        case .keel: Phrase("给过的最高分：\n7 分，给他自己", "Highest score he ever\ngave: 7. To himself.")
        case .granny: Phrase("每天第一道浪\n都是她的", "The first wave of\nthe day is hers.")
        case .cook: Phrase("第一天上班，\n已经升职三次", "First day at work.\nPromoted three times.")
        }
    }
    var remarks: [Phrase] {
        switch self {
        case .cuven: [
            Phrase("放心，我洗过爪子了。这个月洗的。", "Relax, I washed my paws. This month."),
            Phrase("我闻到牛肉了！还有……你的袜子。", "I smell beef! And… your socks."),
            Phrase("我从来不偷吃。我那叫试菜。", "I never steal food. I taste-test."),
            Phrase("地板怎么这么滑？哦，是我的口水。", "Who made the floor so slippery? Oh. I did."),
        ]
        case .keel: [
            Phrase("七分。满分？没有满分。", "Seven out of ten. There is no ten."),
            Phrase("这片芝士歪了两度。重做。", "That cheese is two degrees off. Again."),
            Phrase("不是我碰掉的，是重力。", "I didn't knock it over. Gravity did."),
            Phrase("我不挑剔，是你们太随便。", "I'm not picky. You are careless."),
        ]
        case .granny: [
            Phrase("慢点？我都七十四了，哪有时间慢！", "Slow down? At 74? Who has the time!"),
            Phrase("浪来了站直，油来了躲开，记住没？", "Stand up to waves, duck from hot oil. Got it, dear?"),
            Phrase("这颗金牙，是跟鲨鱼打赌赢来的。", "I won this gold tooth off a shark."),
            Phrase("冲一道浪，翻一块肉，这叫养生。", "One wave, one patty. That's my yoga."),
        ]
        case .cook: [
            Phrase("第一天上班！老板说，我可以当老板了！", "First day! The boss says I can be the boss!"),
            Phrase("菜谱我背下来了，倒着也会背。", "I know the recipe by heart. Backwards, too."),
            Phrase("是不是有什么焦了？那是我的热情！", "Is something burning? That's my passion!"),
            Phrase("我的笔记本呢？……糟了，夹进汉堡了。", "Where's my notebook? …Oh no. Table four ate it."),
        ]
        }
    }
}
