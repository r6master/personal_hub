#!/bin/bash

# PostgreSQL 연결 정보
DB_HOST="localhost"
DB_PORT="5432"
DB_NAME="zinnospace"
DB_USER="postgres"
DB_PASSWORD="postgres"
# SQL 파일이 있는 폴더
SQL_FOLDER=$1

if [ -z "$SQL_FOLDER" ]; then
echo "Error: SQL 파일이 있는 폴더를 지정해주세요."
exit 1
fi

if [ ! -d "$SQL_FOLDER" ]; then
echo "Error: '$SQL_FOLDER' 폴더가 존재하지 않습니다."
exit 1
fi

# 폴더 내 모든 .sql 파일을 알파벳 순서대로 가져오기
for SQL_FILE in $(ls "$SQL_FOLDER"/*.sql | sort); do
  # 변경된 스키마 파일 실행
  echo "Applying changes from $SQL_FILE..."
  psql -h $DB_HOST -p $DB_PORT -d $DB_NAME -U $DB_USER -W $DB_PASSWORD -f "$SQL_FILE"
done

