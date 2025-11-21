import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Shield } from "lucide-react"

export default function PrivacyPolicy() {
  const lastUpdated = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  return (
    <div className="fixed inset-0 overflow-y-auto bg-gray-50">
      <div className="min-h-screen py-8 px-4">
        <div className="max-w-4xl mx-auto pb-12">
          <Card className="border-gray-200 shadow-lg">
            <CardHeader className="space-y-4 border-b">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-3xl text-gray-900">Política de Privacidad</CardTitle>
                <p className="text-sm text-gray-500 mt-1">
                  Última actualización: {lastUpdated}
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-8 space-y-8">
            {/* Introducción */}
            <section>
              <p className="text-gray-700 leading-relaxed">
                Esta Política de Privacidad describe cómo <strong>AION</strong> (en adelante, "la Aplicación")
                recopila, utiliza y protege la información personal de los usuarios en el contexto de uso interno
                de la organización y su integración con servicios externos como Atlassian Jira.
              </p>
            </section>

            {/* 1. Información que Recopilamos */}
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                1. Información que Recopilamos
              </h2>
              <p className="text-gray-700 mb-4">
                AION recopila y almacena la siguiente información cuando utilizas la aplicación:
              </p>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 space-y-3">
                <div>
                  <h3 className="font-semibold text-gray-900">Información de cuenta de usuario:</h3>
                  <p className="text-gray-700">Nombre completo, dirección de correo electrónico corporativo, rol y permisos asignados.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Credenciales de autenticación:</h3>
                  <p className="text-gray-700">Contraseñas cifradas y tokens de sesión.</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Datos de integración con Jira:</h3>
                  <p className="text-gray-700">
                    ID de usuario de Atlassian, tokens OAuth 2.0 cifrados, configuración de sitios
                    de Jira conectados, y datos de sincronización de tareas.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Datos de uso de la aplicación:</h3>
                  <p className="text-gray-700">
                    Tareas creadas, proyectos gestionados, actividad de logs, notificaciones y
                    configuraciones personalizadas.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Información técnica:</h3>
                  <p className="text-gray-700">
                    Dirección IP, tipo de navegador, sistema operativo y registros de actividad
                    para fines de auditoría y seguridad.
                  </p>
                </div>
              </div>
            </section>

            {/* 2. Cómo Usamos tu Información */}
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                2. Cómo Usamos tu Información
              </h2>
              <p className="text-gray-700 mb-4">
                La información recopilada se utiliza exclusivamente para los siguientes propósitos:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>Proporcionar acceso y funcionalidad de la aplicación AION</li>
                <li>Gestionar la autenticación y autorización de usuarios mediante control de acceso basado en roles (RBAC)</li>
                <li>Sincronizar y gestionar tareas entre AION y tu cuenta de Jira mediante OAuth 2.0</li>
                <li>Mantener registros de auditoría y actividad para seguridad y cumplimiento</li>
                <li>Mejorar y optimizar la aplicación basándose en patrones de uso</li>
                <li>Comunicar actualizaciones importantes, mantenimientos o cambios en el sistema</li>
                <li>Proporcionar soporte técnico cuando sea necesario</li>
              </ul>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
                <p className="text-blue-900 font-semibold">
                  ⚠️ Compromiso de privacidad:
                </p>
                <p className="text-blue-800 mt-2">
                  <strong>No vendemos, alquilamos ni compartimos tu información personal con terceros externos</strong>,
                  excepto con Atlassian/Jira según sea estrictamente necesario para proporcionar la funcionalidad
                  de integración autorizada por ti.
                </p>
              </div>
            </section>

            {/* 3. Integración con Atlassian Jira */}
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                3. Integración con Atlassian Jira (OAuth 2.0)
              </h2>
              <p className="text-gray-700 mb-4">
                AION se integra con Jira utilizando el protocolo OAuth 2.0 para acceder a tu cuenta
                de Atlassian de forma segura. Cuando autorizas esta integración:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>Se te redirige a la página oficial de Atlassian para otorgar permisos</li>
                <li>
                  AION solicita únicamente los <strong>permisos mínimos necesarios</strong> para sincronizar
                  tareas (lectura y escritura de issues)
                </li>
                <li>Los tokens de acceso se almacenan <strong>cifrados en nuestra base de datos</strong></li>
                <li>Solo accedemos a los datos de Jira cuando tú interactúas con la funcionalidad de sincronización</li>
                <li>
                  Puedes <strong>revocar el acceso en cualquier momento</strong> desde tu cuenta de Atlassian
                  en: <a href="https://id.atlassian.com/manage-profile/apps" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    https://id.atlassian.com/manage-profile/apps
                  </a>
                </li>
              </ul>
              <p className="text-gray-700 mt-4">
                AION no almacena tu contraseña de Jira. La autenticación se realiza completamente
                a través de los servidores seguros de Atlassian.
              </p>
            </section>

            {/* 4. Almacenamiento y Seguridad de Datos */}
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                4. Almacenamiento y Seguridad de Datos
              </h2>
              <p className="text-gray-700 mb-4">
                Tomamos la seguridad de tus datos muy en serio e implementamos las siguientes medidas:
              </p>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-900 mb-2">🔐 Cifrado</h3>
                  <p className="text-green-800 text-sm">
                    Todos los tokens OAuth, credenciales y datos sensibles se almacenan cifrados en la base de datos
                  </p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-900 mb-2">🔒 HTTPS/TLS</h3>
                  <p className="text-green-800 text-sm">
                    Todas las comunicaciones entre tu navegador y nuestros servidores están cifradas con SSL/TLS
                  </p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-900 mb-2">👥 Acceso Restringido</h3>
                  <p className="text-green-800 text-sm">
                    Solo el personal autorizado de TI tiene acceso a la infraestructura y datos
                  </p>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-semibold text-green-900 mb-2">📝 Auditoría</h3>
                  <p className="text-green-800 text-sm">
                    Mantenemos registros de actividad y logs de acceso para detectar anomalías
                  </p>
                </div>
              </div>
              <p className="text-gray-700 mt-4">
                Los datos se almacenan en servidores seguros con respaldos regulares y
                cumplimos con las mejores prácticas de seguridad de la industria.
              </p>
            </section>

            {/* 5. Retención de Datos */}
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                5. Retención de Datos
              </h2>
              <p className="text-gray-700">
                Conservamos tu información personal mientras mantengas una cuenta activa en AION.
                En caso de desactivación de tu cuenta:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mt-3">
                <li>
                  Los datos personales y tokens de integración se eliminan dentro de <strong>30 días</strong>
                </li>
                <li>
                  Los registros de auditoría se conservan durante <strong>90 días</strong> por requisitos de seguridad
                </li>
                <li>
                  Datos anónimos agregados pueden conservarse indefinidamente para análisis estadístico
                </li>
              </ul>
            </section>

            {/* 6. Tus Derechos como Usuario */}
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                6. Tus Derechos como Usuario
              </h2>
              <p className="text-gray-700 mb-4">
                Como usuario de AION, tienes los siguientes derechos:
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 font-semibold text-sm">1</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Acceso</h3>
                    <p className="text-gray-700">Solicitar una copia de tus datos personales almacenados</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 font-semibold text-sm">2</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Rectificación</h3>
                    <p className="text-gray-700">Corregir información inexacta o incompleta en tu perfil</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 font-semibold text-sm">3</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Eliminación</h3>
                    <p className="text-gray-700">Solicitar la eliminación de tu cuenta y datos asociados</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 font-semibold text-sm">4</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Revocación</h3>
                    <p className="text-gray-700">Desconectar la integración con Jira en cualquier momento</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 font-semibold text-sm">5</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Portabilidad</h3>
                    <p className="text-gray-700">Exportar tus datos en un formato estructurado (JSON/CSV)</p>
                  </div>
                </div>
              </div>
              <p className="text-gray-700 mt-4">
                Para ejercer cualquiera de estos derechos, contacta al administrador del sistema o
                al departamento de TI de la organización.
              </p>
            </section>

            {/* 7. Cookies y Almacenamiento Local */}
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                7. Cookies y Almacenamiento Local
              </h2>
              <p className="text-gray-700 mb-3">
                AION utiliza las siguientes tecnologías de almacenamiento:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700">
                <li>
                  <strong>Cookies de sesión:</strong> Para mantener tu sesión activa mientras usas la aplicación
                </li>
                <li>
                  <strong>Local Storage:</strong> Para guardar preferencias de interfaz y configuración local
                </li>
                <li>
                  <strong>Tokens de autenticación:</strong> Almacenados de forma segura para validar tu identidad
                </li>
              </ul>
              <p className="text-gray-700 mt-3">
                Estas tecnologías son esenciales para el funcionamiento de AION. Puedes limpiar
                el almacenamiento local desde la configuración de tu navegador, pero esto cerrará
                tu sesión y puede afectar la funcionalidad de la aplicación.
              </p>
            </section>

            {/* 8. Compartir Datos con Terceros */}
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                8. Compartir Datos con Terceros
              </h2>
              <p className="text-gray-700 mb-3">
                AION NO comparte tus datos personales con terceros, excepto en los siguientes casos limitados:
              </p>
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-2">
                <div>
                  <h3 className="font-semibold text-amber-900">• Atlassian/Jira:</h3>
                  <p className="text-amber-800 text-sm">
                    Solo cuando autorizas la integración mediante OAuth 2.0 para sincronizar tareas
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-amber-900">• Requerimientos legales:</h3>
                  <p className="text-amber-800 text-sm">
                    Si es requerido por ley, orden judicial o proceso legal aplicable
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-amber-900">• Protección de derechos:</h3>
                  <p className="text-amber-800 text-sm">
                    Para proteger los derechos, propiedad o seguridad de la organización y sus usuarios
                  </p>
                </div>
              </div>
            </section>

            {/* 9. Cambios a esta Política */}
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                9. Cambios a esta Política de Privacidad
              </h2>
              <p className="text-gray-700">
                Nos reservamos el derecho de actualizar esta Política de Privacidad ocasionalmente
                para reflejar cambios en nuestras prácticas, tecnología o requisitos legales.
                Cuando realicemos cambios significativos:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-gray-700 mt-3">
                <li>Actualizaremos la fecha de "Última actualización" al inicio de este documento</li>
                <li>Notificaremos a los usuarios mediante un aviso en la aplicación</li>
                <li>Los cambios entrarán en vigor inmediatamente después de su publicación</li>
              </ul>
              <p className="text-gray-700 mt-3">
                Te recomendamos revisar esta política periódicamente para estar informado sobre
                cómo protegemos tu información.
              </p>
            </section>

            {/* 10. Contacto y Soporte */}
            <section>
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                10. Contacto y Soporte
              </h2>
              <p className="text-gray-700 mb-4">
                Si tienes preguntas, inquietudes o solicitudes relacionadas con esta Política de
                Privacidad o el manejo de tus datos personales, puedes contactarnos:
              </p>
              <div className="bg-gray-100 border border-gray-300 rounded-lg p-6">
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-gray-600">Administrador del Sistema AION</p>
                    <p className="font-semibold text-gray-900">Departamento de TI</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email de soporte:</p>
                    <a href="mailto:soporte.aion@tuorganizacion.com" className="font-semibold text-blue-600 hover:underline">
                      dggalvans@gmail.com
                    </a>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Aplicación:</p>
                    <p className="font-semibold text-gray-900">AION - Sistema de Administración de Servidores</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Footer Legal */}
            <div className="border-t border-gray-300 pt-6 mt-8">
              <p className="text-sm text-gray-600 text-center">
                Al utilizar AION y sus funcionalidades, incluyendo la integración con Atlassian Jira,
                aceptas los términos establecidos en esta Política de Privacidad.
              </p>
              <p className="text-xs text-gray-500 text-center mt-2">
                Esta política está diseñada para cumplir con los requisitos de privacidad de OAuth 2.0
                y las mejores prácticas de protección de datos.
              </p>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  )
}
