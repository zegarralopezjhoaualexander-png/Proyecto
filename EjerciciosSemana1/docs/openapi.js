module.exports ={
  openapi: "3.0.3",
  info:{
    title: "Mi primera API en express",
    version: "1.0.0",
    description: "Backend Developer Web"
  },
  paths: {
    "/api/saludo":{
      get:{
        tags: ["General"],
        summary: "Devuelve un saludo",
        responses:{
          200:{
            description: "Saludo devuelto correctamente", 
            content:{
              "application/json":{
                example:{
                  mensaje: "Hola desde mi API"
                }
      }
            }
          }
        }
      }
    },

    "/api/yo":{
      get:{
        tags: ["Ejercicios"],
        summary: "Devuelve mi nombre y mi carrera",
        responses:{
          200:{
            description: "Nombre y carrera devuelto correctamente", 
            content:{
              "application/json":{
                example:{
                  nombre: "Jhoau zegarra",
                  carrera: "Ingeniería de Software"
                }
      }
            }
          }
        }
      }
    },

    "/api/edad/{anio}":{
      get:{
        tags: ["Ejercicios"],
        summary: "Devuelve la edad de una persona según su año de nacimiento",
        parameters:[

          {

            name: "anio",
            in: "path",
            description: "Año de nacimiento",
            required: true,
            schema: {
              type: "integer"
            }
          }
        ],
        responses:{
          200:{
            description: "Edad devuelta correctamente",
            content:{
              "application/json":{
                example:{
                  añonacimiento: 2007,
                  edad: 19
                }
              }
            }
          },

          400:{
            description: "Año inválido",
            content:{
              "application/json":{
                example:{
                  error: "Año inválido"
                }
              }

            }

          }

        }

      }

    }

  }

};


