USE `librarvore_d`;

-- If these columns are missing, run the following ALTER once, then run this script:
-- ALTER TABLE `livros`
--   ADD COLUMN `editora` VARCHAR(100) NULL,
--   ADD COLUMN `ano` INT NULL,
--   ADD COLUMN `paginas` INT NULL,
--   ADD COLUMN `isbn` VARCHAR(20) NULL;

INSERT IGNORE INTO `categorias` (`nome`, `slug`)
SELECT DISTINCT
  TRIM(t.`categoria`),
  LOWER(REPLACE(TRIM(t.`categoria`), ' ', '-'))
FROM `titulos` t
WHERE t.`categoria` IS NOT NULL
  AND TRIM(t.`categoria`) <> '';

START TRANSACTION;

UPDATE `livros` l
JOIN `titulos` t
  ON (l.`isbn` = t.`isbn` AND t.`isbn` IS NOT NULL AND t.`isbn` <> '')
  OR (l.`titulo` = t.`titulo` AND l.`autor` = t.`autor`)
LEFT JOIN `categorias` c
  ON c.`nome` = TRIM(t.`categoria`)
SET l.`titulo` = t.`titulo`,
    l.`autor` = t.`autor`,
    l.`isbn` = NULLIF(TRIM(t.`isbn`), ''),
    l.`editora` = t.`editora`,
    l.`ano` = CASE
      WHEN TRIM(COALESCE(t.`copyright`, '')) REGEXP '^[0-9]{4}$'
      THEN CAST(TRIM(t.`copyright`) AS UNSIGNED)
      ELSE NULL
    END,
    l.`paginas` = t.`paginas`,
    l.`sinopse` = t.`sinopse`,
    l.`categoria_id` = COALESCE(c.`id`, l.`categoria_id`);

INSERT INTO `livros`
  (`titulo`, `autor`, `isbn`, `editora`, `ano`, `paginas`, `sinopse`, `categoria_id`)
SELECT
  t.`titulo`,
  t.`autor`,
  NULLIF(TRIM(t.`isbn`), ''),
  t.`editora`,
  CASE
    WHEN TRIM(COALESCE(t.`copyright`, '')) REGEXP '^[0-9]{4}$'
    THEN CAST(TRIM(t.`copyright`) AS UNSIGNED)
    ELSE NULL
  END,
  t.`paginas`,
  t.`sinopse`,
  c.`id`
FROM `titulos` t
LEFT JOIN `categorias` c
  ON c.`nome` = TRIM(t.`categoria`)
WHERE NOT EXISTS (
  SELECT 1
  FROM `livros` l
  WHERE (t.`isbn` IS NOT NULL AND t.`isbn` <> '' AND l.`isbn` = t.`isbn`)
     OR (l.`titulo` = t.`titulo` AND l.`autor` = t.`autor`)
);

COMMIT;

SELECT
  (SELECT COUNT(*) FROM `titulos`) AS `titulos_na_origem`,
  (SELECT COUNT(*) FROM `livros`) AS `livros_no_acervo`,
  (SELECT COUNT(*) FROM `livros` WHERE `isbn` IS NOT NULL) AS `livros_sincronizados_com_isbn`;
