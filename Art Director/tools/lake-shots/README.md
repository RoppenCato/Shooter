# The pictures of the three lakes (2026-12-27)

`l.sh` lays one look of the lake into the running game and takes pictures from named places (`EYES` in
`stage\lib\lake\plan.js`) or from `x,z,yaw,pitch,y`. `both.sh` runs several looks at once. `page.py` lays out the numbered page.

    bash tools/lake-shots/both.sh "harvest stilts cliffs" "shore;quay" M
    PART=hall COLS=1 WIDE=1280 bash tools/lake-shots/both.sh "harvest stilts cliffs" "hall" G

They run in the studio's own copy of the game (`work\lake\game`, port 5203). That copy has two things the game does not:
an empty trial level `amber-lake` (four outlaws, no houses), and `window.houses = houses` in `src\view\view.js`.
`CREW=no` leaves the outlaws where the level has them. At 1920 by 1080 give it time: `T=180`.
