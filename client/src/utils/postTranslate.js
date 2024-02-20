import axios from "axios"
import { checkTokenExpire } from "./auth";

export const postTranslate = async(text, language_from, language_to) => {
   try{const request =await axios.post('/api/translate', {text, language_from, language_to},await checkTokenExpire())
    const {is_success, result, message} = request.data;

    if(is_success){
        return result
    } else{
        throw(message)
    }}catch(error){
        console.log(error)
    }
}