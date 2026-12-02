const rtlLetter = /\p{Script=Arabic}|\p{Script=Hebrew}|\p{Script=Syriac}|\p{Script=Thaana}|\p{Script=Nko}|\p{Script=Samaritan}|\p{Script=Mandaic}|\p{Script=Adlam}|\p{Script=Mende_Kikakui}|\p{Script=Hanifi_Rohingya}|\p{Script=Yezidi}|\p{Script=Old_North_Arabian}|\p{Script=Old_South_Arabian}|\p{Script=Inscriptional_Pahlavi}|\p{Script=Inscriptional_Parthian}|\p{Script=Psalter_Pahlavi}|\p{Script=Avestan}|\p{Script=Manichaean}|\p{Script=Chorasmian}|\p{Script=Nabataean}|\p{Script=Palmyrene}|\p{Script=Hatran}|\p{Script=Elymaic}|\p{Script=Sogdian}|\p{Script=Old_Sogdian}|\p{Script=Imperial_Aramaic}/u;

export const TextDirection = (text: string): "rtl" | "ltr" => {
	const first = [...text.trimStart()][0];
	return first != null && rtlLetter.test(first) ? "rtl" : "ltr";
};
