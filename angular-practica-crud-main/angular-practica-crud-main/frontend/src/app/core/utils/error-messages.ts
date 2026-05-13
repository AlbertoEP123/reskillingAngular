export class ErrorMessages {

  static getMessage(error: any): string {
    if (!error) {
      return 'Ocurrió un error desconocido.';
    }

    switch (error.code) {
      case 'CAR_DUPLICATE_BRAND_MODEL':
        return `Ya existe un coche para ${error.details?.brandName} ${error.details?.modelName}.`;
    }

    if (error.status === 400) {
      const raw = error.raw;

      if (Array.isArray(raw?.message)) {
        return raw.message.join('. ');
      }

      if (typeof raw?.message === 'string') {
        return raw.message;
      }

      return 'Payload incorrecto';
    }

    switch (error.status) {
      case 401:
        return 'No autorizado. Inicie sesión para continuar.';
      case 403:
        return 'No tiene permisos para esta acción.';
      case 404:
        return 'Recurso no encontrado.';
      case 409:
        return 'Vehicle conflicts with an existing license plate or brand/model combination'
      case 413:
        return 'El archivo excede el tamaño máximo permitido.';
      case 415:
        return 'Tipo de archivo no permitido.';
      case 500:
        return 'Error interno del servidor.';
    }

    return 'Ocurrió un error inesperado.';
  }
}
