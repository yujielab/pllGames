import CuvenCore

/// What the four cooks say about themselves on the roster: what they are, one sentence for the poster, four remarks when they are chosen
/// and one when they are not.
extension Chef {
    var role: Phrase {
        switch self {
        case .cuven: Phrase("大船犬", "Ship’s dog")
        case .keel: Phrase("船猫", "Ship’s cat")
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
    /// A set-up and a punch line each, with a bar where one takes breath. The balloon lies on the lower part of the poster and must not be wider than it:
    /// at most seven Chinese characters in a piece; English at most two lines in one of the pieces, for Cuven one, because his mouth is so far down.
    var remarks: [Phrase] {
        switch self {
        case .cuven: [
            Phrase("爪子洗过了，|这个月洗的。", "Paws? Washed.|In June."),
            Phrase("我闻到牛肉了！|还有你的袜子。", "I smell beef!|And a sock."),
            Phrase("我从不偷吃，|我那叫试菜。", "I don’t steal.|I taste."),
            Phrase("地怎么是滑的？|哦，我的口水。", "A wet floor?|Oh. My drool."),
        ]
        case .keel: [
            Phrase("七分。满分？|没有满分。", "Seven of ten.|There is no ten."),
            Phrase("芝士歪了两度，|给我重做。", "Crooked cheese.|Do it again."),
            Phrase("不是我碰掉的，|是重力干的。", "I didn’t push it.|Gravity did."),
            Phrase("我不挑剔，|是你们太随便。", "I’m not picky.|You’re sloppy."),
        ]
        case .granny: [
            Phrase("都七十四了，|哪有空慢慢来！", "Slow down?|At 74? No time!"),
            Phrase("浪来要站直，|油来要躲开。", "Big wave: stand.|Hot oil: duck!"),
            Phrase("这颗金牙，|跟鲨鱼赌赢的。", "My gold tooth?|I beat a shark."),
            Phrase("冲浪加翻肉，|这就叫养生。", "One wave, one patty.|That’s my yoga."),
        ]
        case .cook: [
            Phrase("第一天上班，|老板叫我老板！", "My first day,|and I’m boss!"),
            Phrase("菜谱我会背，|倒着也会背。", "I know every recipe.|Backwards!"),
            Phrase("什么焦了？|那是我的热情！", "Burnt?|That’s passion!"),
            Phrase("笔记呢？糟了，|夹汉堡里了。", "My notes? Oh…|In the burger."),
        ]
        }
    }
    /// Shouted from the wall when the player takes his time.
    var plea: Phrase {
        switch self {
        case .cuven: Phrase("看我看我！|看这边！", "Me! Me!|Over here!")
        case .keel: Phrase("选谁都行，|我不在乎。哼。", "Pick anyone.|I don’t care. Much.")
        case .granny: Phrase("选个年轻的嘛，|就是我呀。", "Pick the young one.|That’s me, dear.")
        case .cook: Phrase("我可以的！|真的！大概！", "I can do it!|Really! Maybe!")
        }
    }
}
