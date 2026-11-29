const illustrationByName={
 "phone":"phone","mobile phone":"phone","smartphone":"phone",
 "satellite dish":"satellite-dish","television":"television","tv":"television",
 "coaxial cable":"coaxial-cable","display protector":"display-protector","earphone":"earphone","hdmi cable":"hdmi-cable","phone battery":"phone-battery","phone charger":"phone-charger","phone cover":"phone-cover","phone display":"phone-display","receiver charger":"receiver-charger","receiver remote":"receiver-remote","remote battery":"remote-battery","satellite lnb":"satellite-lnb","satellite receiver":"satellite-receiver","tv led":"tv-led","tv remote":"tv-remote","tv stand":"tv-stand","tv wall mount":"tv-wall-mount"
};
export function getProductIllustrationUrl(record){
 if(!record||!["our_products","related_products"].includes(record.entity_type))return "";
 const normalize=value=>String(value||"").trim().toLowerCase().replace(/[_-]+/g," ").split(" ").filter(Boolean).join(" ");
 const file=illustrationByName[normalize(record.slug)]||illustrationByName[normalize(record.name)];
 return file?(import.meta.env.BASE_URL||"/")+"assets/images/products/"+file+".svg":"";
}
