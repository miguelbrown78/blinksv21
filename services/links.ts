const LINKS_POR_PAGINA = 20;

export interface Link {
  link_id:                 number;
  link_url:                string;
  link_nombre:             string;
  link_texto_titulo:       string;
  link_texto_titulo_fecha: string;
  link_texto_description:  string;
  link_url_img:            string;
  link_site:               string;
  link_fecha_post:         string;
  link_DATE_INSERT:        string;
  categoria_id:            number;
  categoria_nombre:        string;
  users_id:                number;
  autor_nombre:            string;
  autor_email:             string;
  tags_nombres:            string | null;
  tags_ids:                string | null;
  categoria_color:         string | null;
  link_ruta_img:           string | null;
  tags:                    string[];
}

type ApiFetch = (endpoint: string, options?: RequestInit) => Promise<Response>;

export async function getLinks(
  apiFetch: ApiFetch,
  userId:   number,
  offset:   number = 0
): Promise<Link[]> {
  const res = await apiFetch('select.php', {
    method: 'POST',
    body: JSON.stringify({
      sql: 'SELECT * FROM view_links_completa WHERE users_id = :user_id ORDER BY link_DATE_INSERT DESC LIMIT :limite OFFSET :offset',
      params: {
        ':user_id': userId,
        ':limite':  LINKS_POR_PAGINA,
        ':offset':  offset,
      },
    }),
  });

  const data = await res.json();

  if (!data.ok) throw new Error(data.error || 'Error al cargar los links');

  return (data.results ?? []).map((item: Link) => ({
    ...item,
    tags: item.tags_nombres ? item.tags_nombres.split(',') : [],
  }));
}
