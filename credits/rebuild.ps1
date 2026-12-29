$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$meta = (Get-Content studio/chapters.txt -Raw).Replace('title=Kinetic Studies', "title=Kinetic Studies — Sergej Gastilovic`nartist=Sergej Gastilovic`ncomment=Original works by Sergej Gastilovic, created more than 15 years ago and reimagined in 3D with GPT-6.3 Astra.")
$meta | Set-Content credits/chapters.txt
$graph = (Get-Content credits/title.ff -Raw).Trim()
$graph + ';[titled]split=2[hd][smaller];[smaller]scale=1280:720:flags=lanczos[web]' | Set-Content credits/encode.ff
ffmpeg -v error -y -i gallery/Gallery.mp4 -/filter_complex credits/encode.ff -map '[hd]' -an -map_chapters -1 -c:v libx264 -crf 15 -preset medium -pix_fmt yuv420p -g 60 -colorspace bt709 -color_trc bt709 -color_primaries bt709 credits/opening.mp4 -map '[web]' -an -map_chapters -1 -c:v libx264 -crf 20 -preset fast -pix_fmt yuv420p -g 60 -colorspace bt709 -color_trc bt709 -color_primaries bt709 credits/opening-web.mp4
foreach ($suffix in '','-web'){
 $orig="gallery/Gallery$suffix.mp4"
 $out="gallery/Gallery-Sergej-Gastilovic$suffix.mp4"
 ffmpeg -y -v error -ss 10 -i $orig -map 0:v:0 -map_chapters -1 -c:v copy "credits/body$suffix.mp4"
 "file 'opening$suffix.mp4'`nduration 10.0`nfile 'body$suffix.mp4'" | Set-Content "credits/join$suffix.txt"
 ffmpeg -v error -y -f concat -safe 0 -i "credits/join$suffix.txt" -i credits/chapters.txt -map 0:v:0 -map_metadata 1 -map_chapters 1 -c copy -movflags +faststart $out
 ffprobe -v error -show_entries "stream=codec_name,width,height,r_frame_rate,nb_frames,duration:format=size:format_tags=artist,title:chapter=start_time,end_time:chapter_tags=title" -of compact $out
}
