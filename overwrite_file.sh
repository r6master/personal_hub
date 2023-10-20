#!/bin/bash

# SOURCE_DIR과 TARGET_DIR을 인자로 받습니다.
SOURCE_DIR="$1"
TARGET_DIR="$2"

# 덮어쓸 파일들의 목록을 지정합니다.
FABRIC_FILES=(
"fabric.js"
)

WEBPACK_FILES=(
"webpack.config.js"
)

# 대상 폴더로 이동합니다.
cd "$TARGET_DIR"

# 각 파일을 덮어씁니다.
for FILE_NAME in "${FABRIC_FILES[@]}"
do
SOURCE_FILE="$SOURCE_DIR/$FILE_NAME"
if [ -f "$SOURCE_FILE" ]; then
echo "파일변경 $SOURCE_FILE -> $TARGET_DIR/client/node_modules/fabric/dist/"
cp "$SOURCE_FILE" "$TARGET_DIR/client/node_modules/fabric/dist/"
else
echo "경고: 파일 $FILE_NAME을(를) 찾을 수 없습니다."
fi
done

for FILE_NAME in "${WEBPACK_FILES[@]}"
do
SOURCE_FILE="$SOURCE_DIR/$FILE_NAME"
if [ -f "$SOURCE_FILE" ]; then
echo "파일변경 $SOURCE_FILE -> $TARGET_DIR/client/node_modules/react-scripts/config/"
cp "$SOURCE_FILE" "$TARGET_DIR/client/node_modules/react-scripts/config/"
else
echo "경고: 파일 $FILE_NAME을(를) 찾을 수 없습니다."
fi
done

