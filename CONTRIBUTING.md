# Flujo de desarrollo

Este repositorio utiliza un Git Flow simplificado. No se integra trabajo directamente en `main` ni en `develop`: los cambios llegan mediante Pull Request (PR).

## Ramas

- `main`: versiones estables; cada publicación lleva un tag `vX.Y.Z`.
- `develop`: rama de integración para el siguiente lanzamiento.
- `feature/<nombre>`: funcionalidades nuevas, creadas desde `develop`.
- `fix/<nombre>`: correcciones normales, creadas desde `develop`.
- `release/<X.Y.Z>`: preparación de una versión desde `develop`; se integra en `main` y luego en `develop`.
- `hotfix/<nombre>`: correcciones urgentes de producción, creadas desde `main` y luego integradas también en `develop`.

Usa nombres breves en minúsculas separados por guiones, por ejemplo `feature/filtro-comuna`.

## Empezar una tarea

Clona el repositorio y crea `develop` desde `main` la primera vez:

```bash
git clone https://github.com/Sl0t1012/estacionamientos-santiago.git
cd estacionamientos-santiago
git switch main
git switch --create develop
git push --set-upstream origin develop
```

Para las tareas siguientes:

```bash
git switch develop
git pull --ff-only origin develop
git switch --create feature/<nombre>
```

Implementa y prueba el cambio. Después, publica la rama y abre un PR hacia `develop`:

```bash
git push --set-upstream origin feature/<nombre>
```

En GitHub, selecciona `develop` como rama base. Para una corrección urgente, crea `hotfix/<nombre>` desde `main` y abre un PR hacia `main`.

## Pull Requests y revisión

Cada PR debe:

1. Explicar el problema y la solución, enlazando el issue si existe.
2. Ser acotado y tener un título claro, preferentemente con prefijo (`feat:`, `fix:`, `docs:` o `refactor:`).
3. Incluir pruebas para el comportamiento nuevo o corregido y actualizar la documentación relacionada.
4. Pasar la CI y recibir aprobación de otra persona antes de integrarse.

Quien revisa debe comprobar la corrección, los casos límite, el impacto sobre datos y credenciales, la cobertura de pruebas y que la documentación siga siendo válida. Solicita cambios cuando corresponda y vuelve a revisar los nuevos commits. Integra los PR de funcionalidades y correcciones con **Squash and merge**. Para `release` y `hotfix`, usa **Create a merge commit** para conservar la ascendencia necesaria al integrar los cambios de vuelta en `develop`. Elimina la rama una vez completadas las integraciones.

La plantilla de PR contiene una lista de comprobación y GitHub Actions ejecuta las validaciones en los PR hacia `develop` y `main`. Para aplicar la revisión obligatoria, configura reglas de protección en **Settings → Branches** para ambas ramas: exigir PR, una aprobación de otra persona, aprobación de las conversaciones y el resultado exitoso de `CI / validar`. Desactiva el borrado y el force-push de esas ramas. GitHub no permite que una persona apruebe su propio PR; en un repositorio individual, añade una persona revisora o adapta el requisito de aprobación.

## Versiones

Usa versionado semántico `vMAJOR.MINOR.PATCH`: cambios incompatibles incrementan MAJOR, funcionalidades compatibles MINOR y correcciones compatibles PATCH.

1. Abre `release/X.Y.Z` desde `develop` si necesitas estabilizar o actualizar la versión.
2. Abre un PR de la versión hacia `main`, espera CI y revisión, y fusiónalo.
3. Crea y publica un tag anotado sobre el commit de lanzamiento:

   ```bash
   git switch main
   git pull --ff-only origin main
   git tag -a vX.Y.Z -m "Release vX.Y.Z"
   git push origin vX.Y.Z
   ```

4. Publica las notas de versión en GitHub Releases. Integra los cambios de `main` de vuelta en `develop` mediante PR. Elimina `release/X.Y.Z` después de completar el lanzamiento.

Para un hotfix, publica el tag sobre el commit fusionado en `main` y luego integra el hotfix en `develop`.

## Validaciones locales

Con Python 3.11 y las dependencias instaladas (`pip install -r requirements.txt`), ejecuta:

```bash
python -m compileall -q src tests
python -m unittest discover -s tests -v
```
