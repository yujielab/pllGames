import CuvenCore

/// What the four cooks say about themselves on the roster: what they are, one sentence for the poster, four remarks when they are chosen
/// and one when they are not.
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
        case .cuven: Phrase("鼻子特别灵，\n脚底特别滑", "Great nose,\nslippery feet.")
        case .keel: Phrase("给过的最高分：\n7 分，给他自己", "Top score: 7.\nFor himself.")
        case .granny: Phrase("每天第一道浪\n都是她的", "First wave of\nthe day? Hers.")
        case .cook: Phrase("第一天上班，\n已经升职三次", "First day,\n3 promotions.")
        }
    }
    /// Never more than two short lines: the balloon has to fit onto the lower part of the poster.
    var remarks: [Phrase] {
        switch self {
        case .cuven: [
            Phrase("放心，爪子洗过了。这个月洗的。", "I washed my paws! This month."),
            Phrase("我闻到牛肉了！还有……你的袜子。", "I smell beef! And… your socks."),
            Phrase("我从来不偷吃，我那叫试菜。", "Steal? Me? I call it tasting."),
            Phrase("地板怎么滑滑的？哦，我的口水。", "Why's the floor wet? Oh. Drool."),
        ]
        case .keel: [
            Phrase("七分。满分？没有满分。", "Seven of ten. There is no ten."),
            Phrase("这片芝士歪了两度。重做。", "That cheese is two degrees off."),
            Phrase("不是我碰掉的，是重力。", "I didn't push it. Gravity did."),
            Phrase("我不挑剔，是你们太随便。", "I'm not picky. You're careless."),
        ]
        case .granny: [
            Phrase("慢点？都七十四了，哪有空慢！", "Slow down? At 74? No time, dear!"),
            Phrase("浪来站直，油来躲开，记住没？", "Stand for waves, duck for oil."),
            Phrase("这颗金牙，是跟鲨鱼打赌赢的。", "This gold tooth? Won off a shark."),
            Phrase("冲一道浪翻一块肉，这叫养生。", "One wave, one patty: my yoga."),
        ]
        case .cook: [
            Phrase("第一天上班，老板说我能当老板！", "Day one, and I'm already boss!"),
            Phrase("菜谱我背下来了，倒着也会背。", "I know the recipe backwards!"),
            Phrase("什么焦了？那是我的热情！", "Burning? No, that's my passion!"),
            Phrase("笔记本呢？……糟了，夹汉堡里了。", "My notes! …They're in the burger."),
        ]
        }
    }
    /// Shouted from the wall when the player takes his time.
    var plea: Phrase {
        switch self {
        case .cuven: Phrase("看我看我看我！", "Me! Me! Over here!")
        case .keel: Phrase("选谁都行，我才不在乎。哼。", "Pick whoever. I don't care. Much.")
        case .granny: Phrase("孩子，选年轻的嘛。就是我。", "Pick the young one, dear. Me.")
        case .cook: Phrase("我可以的！真的！大概！", "I can do it! Really! Probably!")
        }
    }
}
