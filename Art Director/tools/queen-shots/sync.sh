# lays my painter, the queen's files and the light into my copy of the game
cd "/c/dev/Shooter/Art Director"; A=work/hotel/game/assets/models; mkdir -p $A/queen
for f in furniture houses layers leaves mesh shell sizes wear; do cmp -s stage/lib/houses/$f.js $A/houses/$f.js || cp stage/lib/houses/$f.js $A/houses/$f.js; done
for f in stage/lib/queen/*.js; do b=$(basename $f); cmp -s $f $A/queen/$b || cp $f $A/queen/$b; done
cp out/canyon-queen/models/light.bin out/canyon-queen/models/sky.json $A/queen/
