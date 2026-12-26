# the stills as they are sent: 1280 x 720, one look at a time
cd "/c/dev/Shooter/Art Director"; for k in ${KINDS:-temples peaks domes}; do SIZE=1280x720 bash work/hotel/q.sh $k outside "0,20.5,0,3,20;20,-83.4,-18,-14,20;-18,-12,340,12,20" f-$k-1 f-$k-3 f-$k-4; SIZE=1280x720 bash work/hotel/q.sh $k lobby "0,-30.8,0,8,20.6;4.5,-31.5,20,14,25" f-$k-2 f-$k-5; done
