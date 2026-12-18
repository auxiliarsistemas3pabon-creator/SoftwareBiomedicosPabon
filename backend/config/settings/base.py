"""
Configuración base de Django.

Las settings específicas de cada entorno (dev/prod) heredan de este archivo.
"""
# El orden importa: cada componente puede usar valores de los anteriores.
from .components.api import *  # noqa: F401,F403
from .components.apps import *  # noqa: F401,F403
from .components.auth import *  # noqa: F401,F403
from .components.core import *  # noqa: F401,F403
from .components.database import *  # noqa: F401,F403
from .components.env import *  # noqa: F401,F403
from .components.files import *  # noqa: F401,F403
from .components.i18n import *  # noqa: F401,F403
from .components.middleware import *  # noqa: F401,F403
from .components.observability import *  # noqa: F401,F403
from .components.security import *  # noqa: F401,F403
from .components.services import *  # noqa: F401,F403
