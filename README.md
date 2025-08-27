# ComfyUI-OpenPoser [WIP]

**ComfyUI-OpenPoser** is a custom node extension for [ComfyUI](https://github.com/comfyanonymous/ComfyUI) that provides an interactive **pose editor**.  
It allows you to freely define 18 OpenPose-style keypoints (joints) directly in the ComfyUI front-end without bone-length constraints!
The node generates an image tensor representing the skeleton that can be passed to models which support OpenPose/DWPose/etc input.

---

## Features

- **Interactive pose editor** in the ComfyUI node graph
  - Drag individual joints or the whole skeleton
  - Reset to default T-pose
  - Adjustable dot size for joints within interactive canvas
- **Skeleton rendering** in Python
  - Draws bones and joints from pose data
  - Converts the drawing into a `torch.Tensor` for downstream ComfyUI workflows
- **18 joint support**, modeled after OpenPose (head, torso, arms, legs, ears, eyes)

---

## Installation

1. Clone this repository into your ComfyUI `custom_nodes` directory:

   ```bash
   cd ComfyUI/custom_nodes
   git clone https://github.com/aesethtics/ComfyUI-OpenPoser.git

2. Install the required Python packages:

   ```bash
   pip install -r requirements.txt

3. Restart ComfyUI. The new node OpenPoser will be available.

## Usage

1. Add the OpenPoser node in ComfyUI.

2. Use the interactive canvas in the node UI to drag joints and adjust the pose:
   - Click and drag a dot to move a single joint.
   - Drag inside the canvas (but not on a dot) to move the whole skeleton.
   - Press Reset T-Pose to return to the default pose.
   - Adjust the dot_size widget to change joint marker size within interactive canvas.
   - Edited pose data (visible in text widget) updates live as you drag joints on the canvas.

3. The node outputs an image tensor (IMAGE) representing the drawn skeleton, which can be connected to downstream nodes (e.g., as a conditioning input).

## File Overview

   *openposer.py*
   -  Backend logic for rendering the skeleton to an image and exposing it as a ComfyUI node. Uses PyTorch, NumPy, and Pillow.

   *openposer.js*
   -  Frontend extension that provides the interactive pose editor inside the ComfyUI graph editor. Handles canvas drawing, drag events, and widget controls.

## Example

   - Default output with T-pose (before editing):
   <div><img src="./references/pose1.png" width="50%"></div>
   <div><img src="./references/pose2.png" width="50%"></div>

   - Joint size in canvas can be controlled with number widget:
   <div><img src="./references/pose3.png" width="50%"></div>
   
   - Custom output with "unique" pose (after editing):
   <div><img src="./references/pose4.png" width="50%"></div>

## Planned Updates
   - Support arbitrary resolutions (beyond the 1024 x 1024 default)
   - TBD?