#!/bin/bash
# hinge.sh build · hinge.sh <device id> <degrees> [seconds]: opens (180) or closes (0) the iPhone Duo of the simulator
set -u
tool=/tmp/cuven-hinge
if [ "$1" = build ]; then
  printf '<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd"><plist version="1.0"><dict><key>com.apple.springboard.sbdisplay.service</key><true/></dict></plist>' > $tool.plist
  xcrun --sdk iphonesimulator clang -fobjc-arc -arch arm64 -mios-simulator-version-min=27.1 -framework Foundation -Wl,-sectcreate,__TEXT,__entitlements,$tool.plist "$(dirname "$0")/hinge.m" -o $tool && codesign -s - -f $tool
else
  perl -e 'alarm shift; exec @ARGV' 60 xcrun simctl spawn "$1" $tool "$2" "${3:-1}"
fi
