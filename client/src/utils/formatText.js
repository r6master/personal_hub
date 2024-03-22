export function extractMarkdown(jsonString) {
    // Replace "\nNumber" with "Number" and split
    const regDot = /\\./g;
    const regNewLine = /\n\d/g;
    const regURL = /(http(s)?:\/\/|www.)([a-z0-9\w]+\.*)+[a-z0-9]{2,4}([/a-z0-9-%#?&=\w])+(\.[a-z0-9]{2,4}(\?[/a-z0-9-%#?&=\w]+)*)*/gi
    const regIndex = /\[\.(\d+)\.\]/g;

    //불필요 점 제거
    const textDotRemoved = jsonString.replace(regDot, '.');

    //줄바꿈 추출
    let texts = textDotRemoved.split(regNewLine).map(
        (text, index)=>{
            if(index>0) { 
                return `${index}${text}`}
            else {
                return text
    }})

    let links = {};

    //링크 추출
    for(let i=0; i <texts.length; i++) {
        const tmpLinks = texts[i].match(regURL);

        let indecies = [];
        let match;
        //인덱스 추출
        while ((match = regIndex.exec(texts[i])) !== null) {
            indecies.push(match[1]);
        }

        if(tmpLinks) {
            //링크가 있는 경우
            for(let j=0; j<tmpLinks.length; j++) {
                //링크 인덱스 맵핑
                links[indecies[j]] = tmpLinks[j];

                //링크 제거
                texts[i] = texts[i].replace(`(${tmpLinks[j]})`, '');
            }
        }
    }

    return { texts, links };
}

export function extractZinnoJson(jsonString) {
    const regex = /source=(.*?)&page=(\d+)/;

    let jsonMessage;
    if(typeof jsonString === 'object'){
        jsonMessage = jsonString;
    } else {
        jsonMessage = JSON.parse(jsonString);
    }
    
    const texts = jsonMessage.answer.split('\n').filter(text=>text.length>0);
    const sourceQueries = jsonMessage.source.map(source=>source.match(regex)[0]);

    const sources = sourceQueries.map(query=>parseQueryString(query));
    
    return { texts, sources };
}

export function extractDraftJS(jsonString) {
    const data = JSON.parse(jsonString);
    const { blocks, entityMap } = data;

    const texts = blocks.filter(block => block.text.length > 0).map(block => block.text);
    let links = {};

    for (let i=0; i<entityMap.length; i++) {
        if(entityMap[i].type === 'LINK') {
            links[i] = entityMap[i].data.url;
        }
    }

    return { texts, links };
}

export function capitalizeFirstLetter(string) {
    if(string.length > 0) {
        return string.charAt(0).toUpperCase() + string.slice(1).toLowerCase();
    } else {
        return '';
    }
}

export function makeFullName(firstName, lastName) {
    let name = '';

    name = capitalizeFirstLetter(firstName) + ' ' + capitalizeFirstLetter(lastName);

    return name;
}

function parseQueryString(queryString) {
    const params = {};
    const pairs = queryString.split('&');
    for (let i = 0; i < pairs.length; i++) {
        const pair = pairs[i].split('=');
        params[pair[0]] = pair[1];
    }
    return params;
}