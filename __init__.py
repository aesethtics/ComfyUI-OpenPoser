"""
ComfyUI Custom Node: OpenPoser
A custom node that provides an interactive interface for editing OpenPose skeletons.
"""

from .openposer import NODE_CLASS_MAPPINGS, NODE_DISPLAY_NAME_MAPPINGS

WEB_DIRECTORY = "./web"

__all__ = ['NODE_CLASS_MAPPINGS', 'NODE_DISPLAY_NAME_MAPPINGS', 'WEB_DIRECTORY']
