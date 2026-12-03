'use strict';

// Common names followed by search variants, keyed by the catalog record ID.
window.ortoNomiLocali = {
  apricot: {it:['Albicocco','albicocchi','albicocca','albicocche'],en:['Apricot tree','apricot','apricots'],fr:['Abricotier','abricotiers','abricot','abricots'],de:['Aprikosenbaum','Aprikose','Aprikosen','Marille','Marillen'],es:['Albaricoquero','albaricoque','albaricoques','damasco','chabacano'], 'pt-BR':['Damasqueiro','damasco','damascos','abricó'],ja:['アンズ','あんず','杏'],ar:['شجرة المشمش','مشمش','المشمش']},
  tomato: {en:['Tomato','tomatoes'],fr:['Tomate','tomates'],de:['Tomate','Tomaten'],es:['Tomate','tomates'], 'pt-BR':['Tomate','tomates'],ja:['トマト'],ar:['طماطم','بندورة']},
  potato: {en:['Potato','potatoes'],fr:['Pomme de terre','pommes de terre'],de:['Kartoffel','Kartoffeln'],es:['Patata','patatas','papa','papas'], 'pt-BR':['Batata','batatas'],ja:['ジャガイモ','じゃがいも'],ar:['بطاطس','بطاطا']},
  carrot: {en:['Carrot','carrots'],fr:['Carotte','carottes'],de:['Karotte','Karotten','Möhre','Möhren'],es:['Zanahoria','zanahorias'], 'pt-BR':['Cenoura','cenouras'],ja:['ニンジン','にんじん','人参'],ar:['جزر']},
  cabbage: {en:['Cabbage','cabbages'],fr:['Chou pommé','chou','choux'],de:['Kopfkohl','Kohl'],es:['Repollo','col','repollos'], 'pt-BR':['Repolho','repolhos'],ja:['キャベツ'],ar:['ملفوف','كرنب']},
  'cavolo-verza': {en:['Savoy cabbage','savoy cabbages'],fr:['Chou de Milan','chou frisé'],de:['Wirsing','Wirsingkohl'],es:['Col de Saboya','repollo rizado'], 'pt-BR':['Couve-lombarda'],ja:['ちりめんキャベツ','サボイキャベツ'],ar:['ملفوف سافوي']},
  'lettuce-leaf': {en:['Leaf lettuce','lettuce'],fr:['Laitue à couper','laitue'],de:['Pflücksalat','Blattsalat'],es:['Lechuga de hoja','lechuga'], 'pt-BR':['Alface de folha','alface'],ja:['リーフレタス','レタス'],ar:['خس ورقي','خس']},
  'beans-bush': {en:['Bush bean','bush beans','green beans'],fr:['Haricot nain','haricots nains'],de:['Buschbohne','Buschbohnen'],es:['Judía enana','judías verdes','ejotes'], 'pt-BR':['Feijão-vagem anão','vagem'],ja:['つるなしインゲン','インゲン'],ar:['فاصوليا خضراء']},
  cucumbers: {en:['Cucumber','cucumbers'],fr:['Concombre','concombres'],de:['Gurke','Gurken'],es:['Pepino','pepinos'], 'pt-BR':['Pepino','pepinos'],ja:['キュウリ','きゅうり'],ar:['خيار']},
  eggplant: {en:['Eggplant','eggplants','aubergine','aubergines'],fr:['Aubergine','aubergines'],de:['Aubergine','Auberginen'],es:['Berenjena','berenjenas'], 'pt-BR':['Berinjela','berinjelas'],ja:['ナス','なす'],ar:['باذنجان']},
  rosemary: {en:['Rosemary'],fr:['Romarin'],de:['Rosmarin'],es:['Romero'], 'pt-BR':['Alecrim'],ja:['ローズマリー'],ar:['إكليل الجبل','روزماري']},
  basil: {en:['Basil'],fr:['Basilic'],de:['Basilikum'],es:['Albahaca'], 'pt-BR':['Manjericão'],ja:['バジル'],ar:['ريحان','حبق']},
  tulip: {en:['Tulip','tulips'],fr:['Tulipe','tulipes'],de:['Tulpe','Tulpen'],es:['Tulipán','tulipanes'], 'pt-BR':['Tulipa','tulipas'],ja:['チューリップ'],ar:['توليب','خزامى']},
  rose: {en:['Rose','roses'],fr:['Rose','roses','rosier','rosiers'],de:['Rose','Rosen'],es:['Rosa','rosas','rosal','rosales'], 'pt-BR':['Rosa','rosas','roseira','roseiras'],ja:['バラ','ばら','薔薇'],ar:['ورد','وردة','ورود']},
  'common-jasmine': {en:['Common jasmine','jasmine'],fr:['Jasmin officinal','jasmin'],de:['Echter Jasmin','Jasmin'],es:['Jazmín común','jazmín'], 'pt-BR':['Jasmim-comum','jasmim'],ja:['ソケイ','ジャスミン'],ar:['ياسمين شائع','ياسمين']},
  apple: {en:['Apple tree','apple','apples'],fr:['Pommier','pommiers','pomme'],de:['Apfelbaum','Apfelbäume','Apfel'],es:['Manzano','manzanos','manzana'], 'pt-BR':['Macieira','macieiras','maçã'],ja:['リンゴ','りんご'],ar:['شجرة التفاح','تفاح']},
  strawberry: {en:['Strawberry','strawberries'],fr:['Fraisier','fraise','fraises'],de:['Erdbeere','Erdbeeren'],es:['Fresa','fresas','frutilla'], 'pt-BR':['Morangueiro','morango','morangos'],ja:['イチゴ','いちご'],ar:['فراولة','فريز']},
};
