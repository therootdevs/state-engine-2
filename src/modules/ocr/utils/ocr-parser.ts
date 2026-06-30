export function parserOcrText(text: string){
    const dob = text.match(/(\d{2}\/\d{2}\/\d{4})/)?.[0] ?? null;

    const aadhar =  text.match(/\d{4}\s\d{4}\s\d{4}/)?.[0] ?? null;

    const gender =  text.match(/Male|Female/i)?.[0] ?? null;

    return{
        name: null,
        dob,
        gender,
        aadhar,
        rawText: text,
    };
}

