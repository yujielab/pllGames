// Opens and closes the iPhone Duo of the simulator, for pictures and tests on a Mac nobody sits at. simctl has no command for that.
//   hinge <degrees> [seconds]      180 = open, 130 = half open, 0 = closed; run it with "xcrun simctl spawn", see .github/lab.sh
// It asks the test service of the simulator's own SpringBoard, a way found by github.com/christhoma/devicehubctl (MIT licence). Never part of the app.
#import <Foundation/Foundation.h>
#import <dlfcn.h>
typedef struct { long long words[8]; } Swap;
@interface SBSDisplayToolServiceConnection : NSObject
- (void)swapDisplayWithSettings:(Swap)s completionHandler:(void (^)(NSError *))done;
- (void)unlockForTestingWithCompletion:(void (^)(void))done;
@end

int main(int argc, char **argv) { @autoreleasepool {
  if (argc < 2) return 2;
  dlopen("/System/Library/PrivateFrameworks/SpringBoardServices.framework/SpringBoardServices", RTLD_NOW);
  void *foundation = dlopen("/System/Library/PrivateFrameworks/SpringBoardFoundation.framework/SpringBoardFoundation", RTLD_NOW);
  BOOL (*parse)(NSArray *, Swap *, NSError **) = dlsym(foundation, "SBFDisplayToolSwapSettingsFromArguments");
  Class service = NSClassFromString(@"SBSDisplayToolServiceConnection");
  if (!parse || !service) { fprintf(stderr, "this runtime has no hinge service\n"); return 3; }
  NSString *position = [NSString stringWithFormat:@"-position=%.6f", atof(argv[1]) / 180], *duration = [NSString stringWithFormat:@"-duration=%g", argc > 2 ? atof(argv[2]) : 1];
  Swap s = {0}; __block NSError *e = nil;
  if (!parse(@[position, duration, @"-wait"], &s, &e)) { fprintf(stderr, "%s\n", e.localizedDescription.UTF8String); return 2; }
  SBSDisplayToolServiceConnection *c = [service new];
  for (int i = 0; i < 20; i++) {                                                 // an earlier move may not be over yet
    dispatch_semaphore_t done = dispatch_semaphore_create(0);
    [c swapDisplayWithSettings:s completionHandler:^(NSError *r) { e = r; dispatch_semaphore_signal(done); }];
    if (dispatch_semaphore_wait(done, dispatch_time(DISPATCH_TIME_NOW, 40 * NSEC_PER_SEC))) { fprintf(stderr, "SpringBoard does not answer\n"); return 1; }
    if (![e.localizedDescription containsString:@"in flight"]) break;
    usleep(500000);
  }
  dispatch_semaphore_t free = dispatch_semaphore_create(0);
  [c unlockForTestingWithCompletion:^{ dispatch_semaphore_signal(free); }];
  dispatch_semaphore_wait(free, dispatch_time(DISPATCH_TIME_NOW, 2 * NSEC_PER_SEC));
  printf("hinge %s: %s\n", argv[1], e ? e.localizedDescription.UTF8String : "ok");
  return e ? 1 : 0;
} }
