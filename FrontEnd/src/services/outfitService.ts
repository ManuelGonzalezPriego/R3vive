// import axios from 'axios';
// import type { CreateOutfitDTO, Outfit } from '../models/outfit/outfit.model';

// const api = axios.create({
//   baseURL: 'http://localhost:8080/api/v1/outfit'
// });

// export const PostService = {
//     @GetMapping
//     public List<Outfit> getOutfits(){
//         return outfitService.getAllOutfits();
//     }

//     @GetMapping("/{id}")
//     public Outfit getOutfitById(@PathVariable Long id){
//         return outfitService.getOutfitById(id);
//     }

//     @GetMapping("/name/{name}")
//     public Outfit getOutfitByName(@PathVariable String name){
//         return outfitService.getOutfitByName(name);
//     }

//     @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
//     public ResponseEntity<Outfit> createOutfit(
//             @Parameter(content = @Content(mediaType = MediaType.APPLICATION_JSON_VALUE))
//             @RequestPart("outfit") OutfitDto dto,
//             @RequestPart(value = "images", required = false) List<MultipartFile> images
//     ){
//         return ResponseEntity.ok(outfitService.createOutfit(dto,images));
//     }

//     getAll: async () => {
//         const response = await api.get<Outfit[]>('');
//         return response.data;
//     },

//     getOneById: async (id: number) => {
//         const response = await api.get<Outfit>(`/${id}`);
//         return response.data;
//     },

//     getOneByTitle: async (title: string) => {
//         const response = await api.get<Outfit>(`/title/${title}`);
//         return response.data;
//     },

//     create: async (data: CreateOutfitDTO) => {
//         const response = await api.post<Outfit>('', data);
//         return response.data;
//     },

//     update: async (id: number, data: CreateOutfitDTO) => {
//         const response = await api.patch<Outfit>(`/${id}`, data);
//         return response.data;
//     },

//     DeleteById: async (id: number) => {
//         const response = await api.delete(`/${id}`);
//         return response.data;
//     }   
// };
