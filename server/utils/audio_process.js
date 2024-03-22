const path = require("path");
const ffmpegInstaller = require("@ffmpeg-installer/ffmpeg");
const ffmpeg = require("fluent-ffmpeg");
const fs = require("fs");
const ai = require("./ai");
const LANGUAGE_SET = [
    "ko-KR",
    "en-US",
    "zh-TW",
    "zh",
    "ja-JP",
    "es-US",
    "es-ES",
];
const CHAPTER_KEYWORD = ["문단나눔", "Chapter Split"];
const CONVERT_FPS = 44100;

const logger = require("../utils/logger")("audio_process.js");

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

// 오디오 저장 폴더 유무 확인
const audioPath = path.join(__dirname, "../../", `audioMemos`);
if (!fs.existsSync(audioPath)) {
    fs.mkdirSync(audioPath);

    logger.info("audio processing dir created");
}

const checkLanguageCode = (code) => {
    // 변환 언어 설정
    let langCode;
    if (code && LANGUAGE_SET.indexOf(code)) {
        //매칭되는 언어로 셋팅
        langCode = code;
    } else {
        // 기본 언어로 셋팅
        langCode = LANGUAGE_SET[0];
    }

    return langCode;
};

async function checkStdWordCount(stdWordList, str) {
    let result = {};
    await Promise.all(
        stdWordList.map((element) => {
            const len = str.split(" ").join("").split(element).length - 1;
            result[element] = len;
        })
    );
    return result;
}

async function getChapter(stdWordList, words) {
    let result = {};

    await Promise.all(
        stdWordList.map((element) => {
            for (let i = 0; i < words.length; i++) {
                if (words[i].word.includes(element[0])) {
                    let word = "";
                    let index = 0;
                    while (word.length < element.length) {
                        word = word + words[i + index].word;
                        index++;
                    }

                    if (word.includes(element)) {
                        result[words[i].startSecs] = words[i].word;
                    }
                }
            }
        })
    );
    return result;
}

const speechToText = async (originalPath, targetPath, language, sourceType) => {
    let convertResult = null;

    // 변환 언어 설정
    const langCode = checkLanguageCode(language);

    if (sourceType == "webm" || sourceType == "blob") {
        //음성 처리를 위해 mp3로 변환
        await convertWebmToMp3Promise(originalPath, targetPath);

        const audioContent = {
            content: fs.readFileSync(targetPath).toString("base64"),
        };

        //음성-> 텍스트 변환
        convertResult = await ai.transcriptAudio(
            audioContent,
            "audio/mpeg",
            CONVERT_FPS,
            langCode
        );
    }

    // 불필요한 오디오 파일 삭제
    fs.unlinkSync(originalPath);
    fs.unlinkSync(targetPath);

    return convertResult;
};

const extractChapterFromVideo = async (
    originalPath,
    targetPath,
    language
) => {
    let chapterInfo = [];

    // 변환 언어 설정
    const langCode = checkLanguageCode(language);

    //음성 처리를 위해 mp3로 변환
    await convertWebmToMp3Promise(originalPath, targetPath);

    let all_str = "";
    let words = [];

    const audioContent = {
        content: fs.readFileSync(targetPath).toString("base64"),
    };

    //음성-> 텍스트 변환
    convertResult = await ai.transcriptAudio(
        audioContent,
        "audio/mpeg",
        CONVERT_FPS,
        langCode
    );

    convertResult.forEach(async (result) => {
        all_str += result.alternatives[0].transcript;
        await Promise.all(
            result.alternatives[0].words.map((element) => {
                const startSecs =
                    `${element.startTime.seconds}` +
                    "." +
                    element.startTime.nanos / 100000000;
                const endSecs =
                    `${element.endTime.seconds}` +
                    "." +
                    element.endTime.nanos / 100000000;
                words.push({
                    word: element.word,
                    startSecs: startSecs,
                    endSecs: endSecs,
                });
            })
        );
    });

    const chapters = await getChapter(CHAPTER_KEYWORD, words);
    let timestamp = "00:00:00";
    let description = "";
    for (let i = 0; i < words.length; i++) {
        const chapter = chapters[words[i].startSecs];

        if (chapter) {
            chapterInfo.push({
                title: "",
                timestamp: timestamp,
                description: description,
                info: {
                    keyword: [],
                },
            });
            description = "";
            timestamp = new Date(words[i].startSecs * 1000)
                .toISOString()
                .substring(11, 19);
        }

        if (i === 0) {
            description = words[i].word;
        } else {
            description = description + " " + words[i].word;
        }

        if (i === words.length - 1) {
            chapterInfo.push({
                title: "",
                timestamp: timestamp,
                description: description,
                info: {
                    keyword: [],
                },
            });
        }
    }

    logger.info(chapterInfo);

    // 불필요한 오디오 파일 삭제
    fs.unlinkSync(originalPath);
    fs.unlinkSync(targetPath);

    return chapterInfo;
};

const convertWebmToMp3Promise = (input, output) => {
    // 컨버팅
    return new Promise((resolve, reject) => {
        ffmpeg(input)
            .output(output)
            .outputFPS(CONVERT_FPS)
            .outputOption("-ac", 1)
            .on("end", function () {
                logger.info("conversion ended");
                resolve(null);
            })
            .on("error", function (err) {
                logger.error(err);
                reject(err);
            })
            .run();
    });
};

module.exports = {
    speechToText,
    extractChapterFromVideo,
};
