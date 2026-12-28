// Names that a node, a sprite or a scene already has on the phone, although the stand-in does nothing with them.
// Whoever declares a property of the same name gets an error here too, and not first on the Mac.
@MainActor open class UIResponder {
    init() {}
    open var next: UIResponder? { nil }
    open var canBecomeFirstResponder: Bool { false }
    open var canResignFirstResponder: Bool { true }
    open var isFirstResponder: Bool { false }
    open func becomeFirstResponder() -> Bool { false }
    open func resignFirstResponder() -> Bool { true }
    open var undoManager: AnyObject? { nil }
    open var keyCommands: [AnyObject]? { nil }
    open var inputView: AnyObject? { nil }
    open var inputAccessoryView: AnyObject? { nil }
    open var inputAssistantItem: AnyObject? { nil }
    open var inputViewController: AnyObject? { nil }
    open var inputAccessoryViewController: AnyObject? { nil }
    open var textInputMode: AnyObject? { nil }
    open var textInputContextIdentifier: String? { nil }
    open var editingInteractionConfiguration: Int { 0 }
    open var userActivity: AnyObject?
    open var pasteConfiguration: AnyObject?
    open var activityItemsConfiguration: AnyObject?
    open func reloadInputViews() {}
    // NSObject
    open var description: String { "\(type(of: self))" }
    open var debugDescription: String { description }
    open var hash: Int { 0 }
    open var superclass: AnyClass? { nil }
    open func copy() -> Any { self }
    // UIAccessibility
    open var isAccessibilityElement = false
    open var accessibilityLabel: String?
    open var accessibilityHint: String?
    open var accessibilityValue: String?
    open var accessibilityFrame = CGRect.zero
    open var accessibilityElements: [Any]?
    open var accessibilityLanguage: String?
    open var accessibilityIdentifier: String?
    open var accessibilityElementsHidden = false
    open var accessibilityViewIsModal = false
    open func accessibilityActivate() -> Bool { false }
    open func accessibilityIncrement() {}
    open func accessibilityDecrement() {}
    open func accessibilityPerformEscape() -> Bool { false }
}
