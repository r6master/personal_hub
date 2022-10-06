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
                    let word = '';
                    let index = 0;
                    while (word.length < element.length) {
                        word = word + words[i + index].word
                        index++;
                    }

                    if(word.includes(element)){
                        result[words[i].startSecs]=words[i].word;
                    }
                }
            }
        })
    );
    return result;
}

module.exports = {
    checkStdWordCount,
    getChapter,
};