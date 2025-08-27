import torch
import numpy as np
from PIL import Image, ImageDraw
import json


class OpenPoser:
    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"dots_data": ("STRING", {"default": ""})}}

    RETURN_TYPES = ("IMAGE",)
    FUNCTION = "generate_image"
    CATEGORY = "aesethtics/OpenPoser"

    def generate_image(self, dots_data):
        # Create black 1024x1024 image
        image = Image.new("RGB", (1024, 1024), (0, 0, 0))
        draw = ImageDraw.Draw(image)

        # Define bones (matching JavaScript configuration)
        bones = [
            {"joint1": 1, "joint2": 2, "color": "#990000"},  # Right Shoulderblade
            {"joint1": 1, "joint2": 5, "color": "#993300"},  # Left Shoulderblade
            {"joint1": 2, "joint2": 3, "color": "#996600"},  # Right Arm
            {"joint1": 3, "joint2": 4, "color": "#999900"},  # Right Forearm
            {"joint1": 5, "joint2": 6, "color": "#669900"},  # Left Arm
            {"joint1": 6, "joint2": 7, "color": "#339900"},  # Left Forearm
            {"joint1": 1, "joint2": 8, "color": "#009900"},  # Right Torso
            {"joint1": 8, "joint2": 9, "color": "#009933"},  # Right Upper Leg
            {"joint1": 9, "joint2": 10, "color": "#009966"},  # Right Lower Leg
            {"joint1": 1, "joint2": 11, "color": "#009999"},  # Left Torso
            {"joint1": 11, "joint2": 12, "color": "#006699"},  # Left Upper Leg
            {"joint1": 12, "joint2": 13, "color": "#003399"},  # Left Lower Leg
            {"joint1": 1, "joint2": 0, "color": "#000099"},  # Head
            {"joint1": 0, "joint2": 14, "color": "#330099"},  # Right Eyebrow
            {"joint1": 14, "joint2": 16, "color": "#660099"},  # Right Ear
            {"joint1": 0, "joint2": 15, "color": "#990099"},  # Left Eyebrow
            {"joint1": 15, "joint2": 17, "color": "#990066"},  # Left Ear
        ]

        try:
            if dots_data:
                dots = json.loads(dots_data)

                # Draw bones first
                for bone in bones:
                    joint1_idx = bone["joint1"]
                    joint2_idx = bone["joint2"]

                    if joint1_idx < len(dots) and joint2_idx < len(dots):
                        dot1 = dots[joint1_idx]
                        dot2 = dots[joint2_idx]

                        x1, y1 = dot1.get("x", 512), dot1.get("y", 512)
                        x2, y2 = dot2.get("x", 512), dot2.get("y", 512)

                        # Convert hex to RGB
                        bone_color_hex = bone["color"]
                        bone_color_rgb = tuple(
                            int(bone_color_hex[i : i + 2], 16) for i in (1, 3, 5)
                        )

                        # Draw line with rounded caps
                        draw.line([(x1, y1), (x2, y2)], fill=bone_color_rgb, width=3)

                # Draw dots on top
                dot_radius = 8
                for dot in dots:
                    x = dot.get("x", 512)
                    y = dot.get("y", 512)
                    color_hex = dot.get("color", "#FF0000")

                    # Convert hex to RGB
                    color_rgb = tuple(int(color_hex[i : i + 2], 16) for i in (1, 3, 5))

                    # Draw circle
                    draw.ellipse(
                        [
                            x - dot_radius,
                            y - dot_radius,
                            x + dot_radius,
                            y + dot_radius,
                        ],
                        fill=color_rgb,
                    )

        except (json.JSONDecodeError, KeyError, TypeError) as e:
            # Error fallback - draw red dot in center
            draw.ellipse([512 - 8, 512 - 8, 512 + 8, 512 + 8], fill=(255, 0, 0))

        # Convert to tensor for ComfyUI
        image_array = np.array(image).astype(np.float32) / 255.0
        return (torch.from_numpy(image_array)[None,],)


NODE_CLASS_MAPPINGS = {"OpenPoser": OpenPoser}
NODE_DISPLAY_NAME_MAPPINGS = {"OpenPoser": "OpenPoser"}
