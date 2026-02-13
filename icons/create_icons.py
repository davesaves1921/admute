from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, muted=False):
    # Create image with transparent background
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Colors
    if muted:
        bg_color = (220, 53, 69)  # Red
        fg_color = (255, 255, 255)
    else:
        bg_color = (102, 126, 234)  # Purple
        fg_color = (255, 255, 255)
    
    # Draw circle background
    margin = int(size * 0.1)
    draw.ellipse([margin, margin, size-margin, size-margin], fill=bg_color)
    
    # Draw speaker icon
    center_y = size // 2
    
    if muted:
        # Draw muted speaker with X
        speaker_w = int(size * 0.25)
        speaker_h = int(size * 0.35)
        speaker_x = int(size * 0.3)
        speaker_y = center_y - speaker_h // 2
        
        # Speaker body
        draw.rectangle([speaker_x, speaker_y, speaker_x + speaker_w, speaker_y + speaker_h], 
                      fill=fg_color)
        
        # X mark
        x_size = int(size * 0.3)
        x_x = int(size * 0.6)
        x_y = center_y - x_size // 2
        line_width = max(2, size // 20)
        
        draw.line([x_x, x_y, x_x + x_size, x_y + x_size], 
                 fill=fg_color, width=line_width)
        draw.line([x_x + x_size, x_y, x_x, x_y + x_size], 
                 fill=fg_color, width=line_width)
    else:
        # Draw normal speaker with sound waves
        speaker_w = int(size * 0.25)
        speaker_h = int(size * 0.35)
        speaker_x = int(size * 0.25)
        speaker_y = center_y - speaker_h // 2
        
        # Speaker body
        draw.rectangle([speaker_x, speaker_y, speaker_x + speaker_w, speaker_y + speaker_h], 
                      fill=fg_color)
        
        # Sound waves
        wave_x = speaker_x + speaker_w + int(size * 0.1)
        wave_width = max(2, size // 25)
        
        for i in range(2):
            offset = int(size * 0.1) * (i + 1)
            draw.arc([wave_x, center_y - offset, 
                     wave_x + offset * 2, center_y + offset],
                    start=-30, end=30, fill=fg_color, width=wave_width)
    
    return img

# Create regular icons
for size in [16, 48, 128]:
    img = create_icon(size)
    img.save(f'icon{size}.png')
    print(f'Created icon{size}.png')

# Create muted icons
for size in [16, 48, 128]:
    img = create_icon(size, muted=True)
    img.save(f'icon{size}-muted.png')
    print(f'Created icon{size}-muted.png')

print('All icons created successfully!')
