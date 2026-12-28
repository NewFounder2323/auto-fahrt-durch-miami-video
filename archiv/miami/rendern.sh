# Original-Fassung des Miami-Videos. Braucht projekt/node_modules als Verknüpfung: ln -s ../../projekt/node_modules node_modules
for p in 0 1 2 3;do node render.js pbr2 $((p*930)) $(((p+1)*930)) 1 1 > log$p 2>&1 & done; wait; cat log?; ls pbr2 | wc -l
ffmpeg -v error -y -framerate 60 -i pbr2/%04d.jpg -c:v libx264 -preset medium -crf 18 -maxrate 20M -bufsize 32M -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -an -t 62 -movflags +faststart miami-drive-final.mp4
ffprobe -v error -show_entries stream=codec_type,width,height,duration,nb_frames -show_entries format=size -of compact miami-drive-final.mp4
